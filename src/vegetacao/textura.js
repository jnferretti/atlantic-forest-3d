// Desenha a textura das folhas em um Web Worker quando disponível.
import * as THREE from 'three';
import {rng,desenhaFolhas} from './folhas.js';
import {carregarFotos,comFotos} from './fotosFolhas.js';
export {rng};
const P=.012;
/** uv de atlas; v cresce para cima. larg = nº de células em x */
export const uvA=(cel,u,v,larg=1)=>[((cel&3)+P+u*(larg-2*P))/4,((cel>>2)+1-P-v*(1-2*P))/4];
const naPagina=(C,relevo,dados)=>comFotos(dados,f=>desenhaFolhas(C,T=>{if(globalThis.OffscreenCanvas)return new OffscreenCanvas(T,T);const c=document.createElement('canvas');c.width=c.height=T;return c;},relevo,f));
const noTrabalhador=(C,relevo,dados)=>new Promise((ok,nao)=>{const W=new Worker(new URL('./folhas_trabalhador.js',import.meta.url),{type:'module'}),fim=f=>v=>{clearTimeout(t);W.terminate();f(v);},t=setTimeout(fim(nao),15e3,Error('demorou'));W.onmessage=e=>fim(ok)(e.data);W.onerror=e=>{e.preventDefault?.();fim(nao)(Error(e.message||'trabalhador'));};W.postMessage({C,relevo,dados});});
export const ladoFolhas=q=>q.nivel==='alta'&&!q.movel?1024:512;
let pedido;
// A aplicação pode antecipar o desenho. O tamanho e o estilo precisam coincidir
// com o consumidor para que o atlas de comparação não reutilize o novo.
export function adiantaFolhas(q,relevo=false,foto=false){
  const C=ladoFolhas(q);
  if(pedido?.C===C&&pedido.relevo===relevo&&pedido.foto===foto)return pedido.promessa;
  const produzir=async()=>{
    const dados=foto&&relevo?await carregarFotos():null;
    const desenhar=()=>naPagina(C,relevo,dados);
    return globalThis.OffscreenCanvas&&globalThis.Worker
      ?noTrabalhador(C,relevo,dados).catch(e=>{console.warn('folhas na página:',e.message);return desenhar();})
      :Promise.resolve().then(desenhar);
  };
  const promessa=produzir();
  pedido={C,relevo,foto,promessa};
  return promessa;
}
export async function atlas(q,relevo=false,foto=false){
  const T=ladoFolhas(q)*4,pendente=adiantaFolhas(q,relevo,foto);
  let b;
  try{b=await pendente;}finally{if(pedido?.promessa===pendente)pedido=null;}
  const t=new THREE.DataTexture(b.pixels,T,T);t.userData.fotografico=b.fotografico;t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t;
}
