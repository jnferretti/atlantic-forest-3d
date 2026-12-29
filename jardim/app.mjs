import {mostrarReferenciaCasca} from '../src/vegetacao/referenciasCasca.js';
import {revisao,origem} from './revisao.mjs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {regionais} from '../src/vegetacao/regionais.js';
import {especies} from '../catalogo.mjs';
import {fichas} from './fichas.mjs';
import {criarCena} from './cena.mjs';

const $=s=>document.querySelector(s), todos=s=>document.querySelectorAll(s);
const referencias={
  'mata-0':[new URL('./referencia-0.jpg',import.meta.url).href,'Folhas e galhos da figueira em Tijucas, SC','Fabrício Mil Homens Riella',375698848],
  'mata-4':[new URL('./referencia-4.jpg',import.meta.url).href,'Copa e estipe de um jerivá adulto em Jaguaré, ES','Marcio Santos Ferreira',375985087]
};
for(const {chave,taxon,foto} of regionais){
  referencias[chave]=['./referencias/'+chave+'.webp','Fotografia de '+taxon,foto.autor+' · '+foto.licenca,foto.url];
}
const comparacao=$('#comparacao');
comparacao.addEventListener('toggle',()=>{
  if(!comparacao.open)return;
  const ref=referencias[comparacao.dataset.chave];
  if(!ref)return;
  const [src,alt,autor,id]=ref, img=comparacao.querySelector('img'),credito=comparacao.querySelector('a');
  img.alt=alt;
  img.src=src;
  credito.textContent=alt+' · '+autor+(typeof id==='string'?' ↗':' · CC BY 4.0 ↗');
  credito.href=typeof id==='string'?id:'https://www.inaturalist.org/observations/'+id;
});
const paths={
  grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  pin:'M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17v.1',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  dusk:'M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 4v3M3 8l2 2M21 8l-2 2',
  bulb:'M9 17Q9 15 7 13a7 7 0 1 1 10 0Q15 15 15 17ZM10 21h4',
  expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  frame:'M8 3H4v4m12-4h4v4M4 17v4h4m12-4v4h-4M12 17V7m0 6-4-3m4 1 4-4',
  zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10h6m-3-3v6',
  orbit:'M7 17C-6 11 6 5 15 8L12 5M15 8l-4 2M17 8c12 5 0 11-9 8l3 3M8 16l4-2',
  left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',close:'M5 5l14 14M5 19 19 5',
  eye:'M1 12Q12-4 23 12Q12 28 1 12M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  leaf:'M5 18C-1 4 14 7 21 2c1 15-6 21-16 16ZM3 22l12-12',
  down:'M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6'
};
for(const el of todos('[data-i]'))el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[el.dataset.i]+'"/></svg>';
const palco=$('#palco'),aviso=$('#aviso'),previa=$('#previa');
let cena,atual,versao=0;
try{cena=criarCena($('canvas'))}catch(e){console.warn(e)}
const loader=new GLTFLoader();
let ativo,pendente;
const ordem=['mata-4','mata-16','guia-202'];
const itens=[...especies].sort((a,b)=>(ordem.indexOf(a.chave)+1||99)-(ordem.indexOf(b.chave)+1||99)||a.nome.localeCompare(b.nome,'pt-BR'));
const galeria=$('#galeria'),faixa=$('#faixa');
const normalizar=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
$('#colecao small').textContent=itens.length+' espécies';
const novas=new Set(regionais.map(e=>e.chave));
const buscaPorItem=itens.map(e=>normalizar([e.nome,e.taxon,fichas[e.chave].familia].join(' ')));
for(const e of itens){
  const b=document.createElement('button');
  b.dataset.especie=e.chave;
  b.innerHTML='<img alt="" loading="lazy" decoding="async" src="./miniaturas/'+e.chave+'.webp"><span>'+e.nome.replace('Bromélia · ','')+'<em>'+e.taxon+'</em></span>';
  b.onclick=()=>selecionar(e);
  faixa.append(b);
  const ficha=b.cloneNode(true);
  delete ficha.dataset.especie;
  ficha.dataset.chave=e.chave;
  ficha.onclick=()=>{galeria.close();selecionar(e)};
  $('#grade').append(ficha);
}
function filtrar(){
  const busca=normalizar($('#busca').value.trim()),grupo=$('#grupo').value;
  let quantidade=0;
  itens.forEach((e,i)=>{
    const tipo=e.chave.startsWith('guia-')?'Sub-bosque':[4,19].includes(e.perfilMata)?'Palmeiras':'Árvores';
    const noGrupo=grupo==='novas'?novas.has(e.chave):!grupo||tipo===grupo;
    const visivel=noGrupo&&buscaPorItem[i].includes(busca);
    $('#grade').children[i].hidden=!visivel;
    if(visivel)quantidade++;
  });
  $('#contagem').textContent=quantidade?quantidade+(quantidade===1?' espécie':' espécies'):'Nenhuma espécie encontrada. Tente outro nome ou grupo.';
}
$('#colecao').onclick=()=>{filtrar();galeria.showModal();$('#busca').focus()};
$('#grupo').onchange=$('#busca').oninput=filtrar;
function liberar(objeto){
  const texturas=new Set();
  objeto?.traverse(no=>{
    if(!no.isMesh)return;
    no.geometry.dispose();
    for(const m of [no.material].flat()){
      for(const t of Object.values(m))if(t?.isTexture)texturas.add(t);
      m.dispose();
    }
  });
  for(const t of texturas){t.dispose();t.image?.close?.()}
}
function marcar(tipo,valor){
  for(const b of todos('[data-'+tipo+']'))b.setAttribute('aria-pressed',b.dataset[tipo]===valor);
}
for(const tipo of ['luz','vista']){
  for(const b of todos('[data-'+tipo+']'))b.onclick=()=>{
    marcar(tipo,b.dataset[tipo]);cena?.[tipo](b.dataset[tipo]);
  };
}
marcar('luz','dia');
async function selecionar(e){
  const token=++versao;
  atual=itens.indexOf(e);
  const {chave,nome,taxon}=e,f=fichas[chave];
  history.replaceState(null,'','#'+chave);
  marcar('especie',chave);marcar('chave',chave);
  const btn=faixa.children[atual];
  faixa.scrollLeft=btn.offsetLeft-(faixa.clientWidth-btn.offsetWidth)/2;
  marcar('vista','inteira');
  $('h1').textContent=nome;
  document.title=nome+' · Jardim Botânico';
  $('article details:not(#comparacao)').open=false;
  $('#numero').textContent='Espécie '+String(atual+1).padStart(2,'0')+' / '+itens.length;
  for(const [id,v] of Object.entries({taxon,...f,forma:f.forma.split(' de ')[0],coleta:e.coleta,limites:e.limites,fonte:e.fonte+' ↗'})){
    const campo=$('#'+id);if(campo)campo.textContent=v;
  }
  comparacao.open=false;
  comparacao.hidden=!referencias[chave];
  comparacao.dataset.chave=chave;
  comparacao.querySelector('img').removeAttribute('src');
  const nota=$('#revisao');
  nota.textContent=e.fotoCasca?.grau==='needs_id'
    ? 'Casca ilustrativa. A identificação da árvore na foto de referência ainda aguarda confirmação.'
    : chave==='guia-204'?origem:revisao[chave]?'Modelo ajustado, em revisão botânica. '+revisao[chave]+'. Evite usá-lo para identificação.':'';
  nota.hidden=!nota.textContent;
  $('#fonte').href=e.url;
  mostrarReferenciaCasca(document.getElementById('referencia-casca'),e.perfilMata);
  const url=new URL('./modelos/'+chave+'.glb',document.baseURI).href;
  $('#baixar').href=url;
  previa.src='./miniaturas/'+chave+'.webp';
  palco.dataset.estado='carregando';
  aviso.textContent='Carregando modelo…';
  pendente?.abort();
  pendente=new AbortController();
  try{
    if(!cena)throw Error('WebGL indisponível');
    const resp=await fetch(url,{signal:pendente.signal});
    if(!resp.ok)throw Error(resp.statusText);
    const dados=await resp.arrayBuffer();
    if(token!==versao)return;
    const {scene}=await loader.parseAsync(dados,'');
    if(token!==versao){liberar(scene);return}
    cena.mostrar(scene,chave);liberar(ativo);ativo=scene;
    cena.vista('inteira');
    palco.dataset.estado='pronto';
    aviso.textContent='Arraste para girar · Aproxime com scroll ou pinça';
  }catch(erro){

    if(token!==versao)return;
    palco.dataset.estado='erro';
    aviso.textContent='Imagem estática · ';
    const b=document.createElement('button');b.textContent='Tentar 3D novamente';
    b.onclick=()=>selecionar(e);aviso.append(b);
  }
}
const mover=n=>selecionar(itens[(atual+n+itens.length)%itens.length]);
$('#ant').onclick=()=>mover(-1);$('#prox').onclick=()=>mover(1);
$('#ajuda').onclick=()=>$('dialog').showModal();
$('#ampliar').onclick=()=>{
  const aberto=palco.classList.toggle('ampliado');
  $('article').inert=$('nav').inert=$('header').inert=aberto;
  $('#ampliar').setAttribute('aria-label',$('#ampliar').title=aberto?'Fechar visor ampliado':'Expandir visor');
  $('#ampliar path').setAttribute('d',paths[aberto?'close':'expand']);
};
addEventListener('keydown',e=>{
  if(galeria.open||$('dialog').open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'&&palco.classList.contains('ampliado'))$('#ampliar').click();
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')mover(e.key==='ArrowRight'?1:-1);
});
selecionar(itens.find(e=>e.chave===location.hash.slice(1))??itens[0]);
