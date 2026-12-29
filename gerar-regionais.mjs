// Execute na raiz com node gerar-regionais.mjs. Requer ImageMagick e Chromium.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { DataTexture } from 'three';
import { exportarGLB } from './exportar.mjs';
import { criarPlanta } from './index.mjs';
import { regionais } from './src/vegetacao/regionais.js';

const credits = readFileSync('CREDITOS.md', 'utf8');
const mit = readFileSync('LICENSE-treegen.txt', 'utf8');
const especies = Array.from({ length: 20 }, (_, n) => {
  const perfil = 32 + n;
  const fichas = regionais.filter(r => r.perfilMata === perfil);
  if (fichas.length !== 1) throw Error('Esperada uma ficha para mata-' + perfil);
  const [ficha] = fichas;
  const { base, taxon } = ficha;
  if (!Number.isInteger(base)) throw Error('Base inválida para ' + taxon);
  const origem = credits.split('### mata-' + perfil + ' · ')[1]?.split('\n##')[0].trim();
  if (!origem) throw Error('Créditos ausentes para mata-' + base);
  return { ...ficha, chave: 'mata-' + perfil, origem };
}).filter(e=>process.argv.length===2||process.argv.slice(2).includes(e.chave));

function texturas(i,perfil) {
  const chave='mata-'+i,mapas={};
  for(const tipo of ['folha','casca','normal']){
    const caminho='texturas/'+(tipo==='folha'?'mata-'+perfil:chave)+(tipo==='folha'?'':'-'+tipo)+'.webp';
    if(i===29&&tipo!=='folha')continue;
    if(!existsSync(caminho))throw Error(caminho);
    const [w,h]=execFileSync('magick',['identify','-format','%w %h',caminho],{encoding:'utf8'}).split(' ').map(Number);
    const rgba=execFileSync('magick',[caminho,'-depth','8','rgba:-'],{maxBuffer:w*h*4+1024});
    mapas[tipo]=new DataTexture(new Uint8Array(rgba),w,h);
    mapas[tipo].needsUpdate=true;
  }
  return mapas;
}

// Preserva o bloco binário e aplica os termos das texturas de origem.
function atribuir(path, { base, taxon, limites, origem }) {
  const source = taxon + '\n\n' + origem;
  const terms = 'by/4.0';
  const bytes=readFileSync(path);
  const end=20+bytes.readUInt32LE(12);
  const model=JSON.parse(bytes.toString('utf8',20,end));
  model.asset.copyright='Garuva 3D — Atlantic Forest 3D. Original geometry CC BY 4.0. Model terms https://creativecommons.org/licenses/'+terms+'/ subject to individual texture rights. See asset.extras.';
  model.asset.extras={...model.asset.extras,botanicalNote:[limites,'Illustration only. Do not use for species identification.'].filter(Boolean).join(' '),source:'https://github.com/jnferretti/atlantic-forest-3d',credits:source,treegen:mit,changes:'Texture derivatives converted to PNG and mapped onto procedural geometry.'};
  const json=Buffer.from(JSON.stringify(model));
  const pad=Buffer.alloc((4-json.length%4)%4,32);
  const result=Buffer.concat([bytes.subarray(0,20),json,pad,bytes.subarray(end)]);
  result.writeUInt32LE(result.length,8);
  result.writeUInt32LE(json.length+pad.length,12);
  writeFileSync(path,result);
}

for (const ficha of especies) {
  const path = 'modelos/' + ficha.chave + '.glb';
  const objeto = criarPlanta(ficha.chave, texturas(ficha.base,ficha.perfilMata));
  await exportarGLB(objeto, path);
  atribuir(path, ficha);
  console.log(path, objeto.geometry.index.count / 3);
}

const destino = new URL('./jardim/miniaturas/', import.meta.url);
const three = new URL('../', import.meta.resolve('three'));
const modelos = new Map(especies.map(({ chave }) => [
  '/' + chave + '.glb', new URL('./modelos/' + chave + '.glb', import.meta.url)
]));
await mkdir(destino, { recursive: true });
const browser = await chromium.launch({ channel: existsSync(chromium.executablePath()) ? undefined : 'chrome', args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  await page.route('**/*', route => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/') return route.fulfill({
      contentType: 'text/html',
      body: '<script type="importmap">{"imports":{"three":"/build/three.module.js"}}</script>'
    });
    if (modelos.has(pathname)) return route.fulfill({ path: fileURLToPath(modelos.get(pathname)) });
    if (!/^\/(build|examples\/jsm)\/.*\.js$/.test(pathname)) return route.abort();
    return route.fulfill({ path: fileURLToPath(new URL(pathname.slice(1), three)), contentType: 'text/javascript' });
  });
  await page.goto('http://miniaturas.local/');
  for (const { chave } of especies) {
    const dados = await page.evaluate(async chave => {
      const T = await import('three');
      const { GLTFLoader } = await import('/examples/jsm/loaders/GLTFLoader.js');
      const { scene } = await new GLTFLoader().loadAsync('/' + chave + '.glb');
      const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
      renderer.clippingPlanes = [new T.Plane(new T.Vector3(0,1,0),0)];
      renderer.setSize(1280, 1280);
      const camera = new T.OrthographicCamera();
      const centro = new T.Box3().setFromObject(scene).getCenter(new T.Vector3());
      const direcao = new T.Vector3(0.55, 0.16, 1).normalize();
      camera.position.copy(centro).addScaledVector(direcao, 100);
      camera.lookAt(centro);
      camera.updateMatrixWorld();
      // Medir os vértices na vista escolhida evita margens extras da caixa global.
      const caixa = new T.Box3();
      const ponto = new T.Vector3();
      scene.traverse(obj => {
        if (!obj.isMesh) return;
        const matriz = new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse, obj.matrixWorld);
        const pos = obj.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) if(pos.getY(i)>=0) caixa.expandByPoint(ponto.fromBufferAttribute(pos, i).applyMatrix4(matriz));
      });
      const { x, y } = caixa.getCenter(ponto);
      const tamanho = caixa.getSize(ponto);
      const raio = Math.max(tamanho.x, tamanho.y) / 1.88;
      Object.assign(camera, { left: x - raio, right: x + raio, bottom: y - raio, top: y + raio });
      camera.updateProjectionMatrix();
      scene.add(new T.HemisphereLight(0xf2f8ff, 0xffe5bf, 1.55));
      const sol = new T.DirectionalLight(0xfff2d9, 2.45);
      sol.position.set(-3, 5, 4);
      const recorte = new T.DirectionalLight(0xe1f4ff, 1.6);
      recorte.position.set(2, 3, -4);
      scene.add(sol, recorte);
      renderer.render(scene, camera);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 640;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(renderer.domElement, 0, 0, 640, 640);
      renderer.dispose();
      renderer.forceContextLoss();
      return canvas.toDataURL('image/webp', 0.96).split(',')[1];
    }, chave);
    await writeFile(new URL(chave + '.webp', destino), Buffer.from(dados, 'base64'));
    console.log(chave);
  }
} finally {
  await browser.close();
}
