// Recria os modelos de árvores com as texturas locais. Requer ImageMagick.
import {execFileSync} from 'node:child_process';
import {DataTexture} from 'three';
import {exportarGLB} from './exportar.mjs';
import {criarPlanta} from './index.mjs';
import {existsSync} from 'node:fs';

for(const i of [0,16,17,18,25,26,27,28,29,30,31]){
  const chave='mata-'+i,mapas={};
  if(process.argv.length>2&&!process.argv.slice(2).includes(chave))continue;
  for(const tipo of ['folha','casca','normal']){
    const caminho='texturas/'+chave+(tipo==='folha'?'':'-'+tipo)+'.webp';
    if(i===29&&tipo!=='folha')continue;
    if(!existsSync(caminho))throw Error(caminho);
    const [w,h]=execFileSync('magick',['identify','-format','%w %h',caminho],{encoding:'utf8'}).split(' ').map(Number);
    const rgba=execFileSync('magick',[caminho,'-depth','8','rgba:-'],{maxBuffer:w*h*4+1024});
    mapas[tipo]=new DataTexture(new Uint8Array(rgba),w,h);
    mapas[tipo].needsUpdate=true;
  }
  const objeto=criarPlanta(chave,mapas);
  await exportarGLB(objeto,'modelos/'+chave+'.glb');
  console.log(chave,objeto.geometry.index.count/3,objeto.material.map(m=>m.name));
}
await import('./atribuir.mjs');
