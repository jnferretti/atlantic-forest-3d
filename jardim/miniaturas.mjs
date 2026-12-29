import { existsSync } from 'node:fs';
// Execute com node jardim/miniaturas.mjs após exportar os GLBs.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { especies } from '../catalogo.mjs';

const destino = new URL('./miniaturas/', import.meta.url);
const three = new URL('../', import.meta.resolve('three'));
const modelos = new Map(especies.map(({ chave }) => [
  '/' + chave + '.glb', new URL('../modelos/' + chave + '.glb', import.meta.url)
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
    if (process.argv.length>2 && !process.argv.slice(2).includes(chave)) continue;
    if (!chave.startsWith("mata-")) continue;
    const dados = await page.evaluate(async chave => {
      const T = await import('three');
      const { GLTFLoader } = await import('/examples/jsm/loaders/GLTFLoader.js');
      const { scene } = await new GLTFLoader().loadAsync('/' + chave + '.glb');
      const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
      renderer.clippingPlanes = [new T.Plane(new T.Vector3(0,1,0),0)];
      renderer.setSize(1280, 1280);
      const camera = new T.OrthographicCamera();
      const centro = new T.Box3().setFromObject(scene).getCenter(new T.Vector3());
      const direcao = new T.Vector3(0.55, ['guia-202','guia-203'].includes(chave) ? 1.12 : 0.16, 1).normalize();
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
