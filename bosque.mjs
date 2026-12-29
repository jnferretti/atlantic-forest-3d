import {rolldown} from 'rolldown';
import {readFileSync,writeFileSync} from 'node:fs';
import {regionais} from './src/vegetacao/regionais.js';
const bundle=await rolldown({input:'jardim/bosque.mjs'});
const {output:[{code}]}=await bundle.generate({format:'iife',minify:true});
await bundle.close();
const fotos={};
for(const {perfilMata:base} of regionais){
  fotos[base]={};
  for(const tipo of ['folha','ramagem','casca','normal']){
    fotos[base][tipo]='data:image/webp;base64,'+readFileSync('texturas/mata-'+base+(tipo==='folha'?'':'-'+tipo)+'.webp','base64');
  }
}
const referencias=Object.fromEntries(regionais.map(({chave})=>[chave,
  'data:image/webp;base64,'+readFileSync('jardim/referencias/'+chave+'.webp','base64')]));
const creditos=['CREDITOS.md','LICENSING.md','LICENSE','LICENSE-three.txt','LICENSE-treegen.txt'].map(nome=>readFileSync(nome,'utf8')).join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;');
writeFileSync('site/bosque.html',`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Garuva · Bosque da Mata Atlântica</title>
<style>*{box-sizing:border-box}body{margin:0;color:#eff6e9;font:14px system-ui;background:#263629}canvas{display:block}section,details{position:fixed;background:#12281fed;border:1px solid #ffffff24;border-radius:15px;padding:17px;box-shadow:0 6px 28px #09190826}section{top:16px;left:16px;max-width:calc(100vw - 32px)}small{letter-spacing:.16em;color:#c9e9ae}select{font:inherit;color:inherit;background:#243f31;border:0;border-radius:6px;padding:6px}#especie{display:block;font-size:19px;width:100%;margin:9px 0}label{display:inline-flex;align-items:center;gap:7px;margin-top:13px}input{accent-color:#cee99f;width:84px}details{left:16px;bottom:14px;max-width:min(590px,92vw);max-height:60vh;overflow:auto;padding:10px 14px}summary{cursor:pointer}pre{white-space:pre-wrap;overflow-wrap:anywhere}a{color:#d0edac}@media(max-width:600px){section{padding:10px}#especie{font-size:15px}}#comparar{position:static;background:none;border:none;box-shadow:none;padding:10px 0 0;max-height:49vh;max-width:min(290px,80vw)}#comparar img{display:block;width:100%;height:min(34vh,300px);object-fit:contain;margin:8px 0;background:#10201a}#comparar a{font-size:12px}</style>
<canvas id="mata"></canvas><section><small>MATA ATLÂNTICA · 20 ÁRVORES</small><select id="especie" aria-label="Árvore"></select><i id="taxon"></i><br>
<label>Vento <input type="range" id="vento" min="0" max="3" value="1" step=".1"></label>
<select id="nivel" aria-label="Detalhe"><option value="0">Detalhado</option><option value="1">Médio</option><option value="2">Distante</option></select><br><select id="vista" aria-label="Enquadramento"><option value="inteira">Árvore inteira</option><option value="casca">Tronco e bromélias</option></select> <label><input style="width:auto" type="checkbox" id="luz">Contraluz</label><details id="comparar"><summary>Ver fotografia de referência</summary><img id="foto" alt=""><a id="autor" target="_blank" rel="noopener"></a></details></section>
<details><summary>Sobre o bosque e créditos</summary><p>Arraste para girar. Use a roda ou a pinça para aproximar. O bosque é uma composição artística com folhas fotografadas e cascas individuais. Musgos, líquens e bromélias são ilustrativos. A referência regional de Joinville não confirma cada ocorrência em Garuva.</p><a href="./index.html">Jardim das 42 plantas</a><p id="origem"></p><p id="referencia-casca" hidden></p><a id="fonte" target="_blank" rel="noopener">Fonte da árvore selecionada</a><pre>${creditos}</pre></details>
<script>window.referencias=${JSON.stringify(referencias)};window.fotos=${JSON.stringify(fotos)};${code.replaceAll('</script','<\\/script')}</script></html>`);
