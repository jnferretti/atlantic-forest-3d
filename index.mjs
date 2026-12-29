export {criarVento} from './vento.mjs';
import {interior,texturaInterior} from './src/vegetacao/interior.js';
import {criarGeometria as gerar} from './core.mjs';
import {criarSubbosque} from './subbosque.mjs';
import {limparGeometria} from './limpar.mjs';
export {especies} from './catalogo.mjs';

export function criarGeometria(chave, opcoes){
  const original=gerar(chave,opcoes);
  try{
    const g=limparGeometria(original);
    // A malha já vem com normais quantizadas. Após a limpeza,
    // SNORM16 mantém precisão na GPU sem pagar por três floats por vértice.
    if(chave.startsWith('mata-')){
      const n=g.attributes.normal;
      g.setAttribute('normal',new BufferAttribute(Int16Array.from(n.array,x=>Math.round(x*32767)),3,true));
    }
    return g;
  }
  finally{original.dispose()}
}

// As lâminas individuais usam u entre 2 e 3 no shader do Garuva.
// Traduzimos para UV padrão e separamos a madeira sem alterar o gerador.
import {Vector3,BufferAttribute,Float32BufferAttribute,Mesh,MeshStandardMaterial,DoubleSide,RepeatWrapping,SRGBColorSpace} from 'three';
import {especies} from './catalogo.mjs';

export function criarPlanta(chave,{variante=0,lod=0,folha,casca,normal,ramagem}={}){
  const ficha=especies.find(e=>e.chave===chave);
  if(lod && ficha?.base==null)throw new RangeError('LOD com materiais disponível para as árvores regionais');
  const original=gerar(chave,{variante,lod},interior);
  let g;
  try{
    if(chave==='mata-15'||chave==='mata-0') substituirCartoes(original,chave==='mata-15');
    g=limparGeometria(original);
  }finally{original.dispose()}
  if(chave.startsWith('guia-'))return criarSubbosque(chave,g,folha,ficha);
  if(chave==='mata-29')casca=normal=null;
  const {aV,uv,cor,position}=g.attributes;
  const cores=new Float32BufferAttribute(new Float32Array(position.count*3),3);
  let bromelia;
  const partes=new Uint8Array(position.count);
  for(let i=0;i<position.count;i++){
    const tipo=Math.round(aV.getX(i)*255/60);
    // Rosetas epífitas também usam U de 2 a 3, mas V começa em 2.
    const lamina=tipo===3&&uv.getX(i)>=2&&uv.getY(i)<=1;
    if(ficha.foto && !bromelia && tipo===3 && uv.getY(i)>=2 && uv.getX(i)>=2)
      bromelia=[position.getX(i),position.getY(i),position.getZ(i)];
    const lenho=tipo===1||tipo===2;
    // Nos níveis distantes, converter a célula do atlas em UV do ramo recortado.
    if(lod && tipo===0){
      const u=uv.getX(i)*4,v=uv.getY(i)*4;
      uv.setXY(i,-3+(u-Math.floor(u)-.012)/.976,(1-(v-Math.floor(v))-.012)/.976);
    }
    const interno=(tipo===4||lod&&tipo===0)&&uv.getX(i)<=-2;
    partes[i]=interno?3:lamina?1:lenho?2:0;
    if(interno)uv.setX(i,uv.getX(i)+3);
    if(lamina)uv.setX(i,uv.getX(i)-2);
    // O gerador mede a madeira em metros e fecha a volta a cada 90 cm.
    if(lenho)uv.setXY(i,uv.getX(i)/.9,uv.getY(i)/.9);
    for(let j=0;j<3;j++){
      const tom=(cor.getComponent(i,j)*255/180)**2*aV.getW(i);
      // Fotos já contêm cor. Conservar a variação local e a oclusão sem escurecer duas vezes.
      const fator=lamina&&folha && ficha.foto ? (.48+.66*aV.getW(i))*(.85+.6*tom)
        : lamina&&folha ? .5+tom : lenho&&casca ? .4+tom : tom;
      cores.setComponent(i,j,Math.min(1,fator));
    }
  }
  g.setAttribute('color',cores);
  for(const nome of ['cor','aV'])g.deleteAttribute(nome);
  const lotes=[[],[],[],[]],idx=g.index.array;
  for(let i=0;i<idx.length;i+=3)lotes[partes[idx[i]]].push(idx[i],idx[i+1],idx[i+2]);
  g.clearGroups();
  if(ramagem)ramagem.colorSpace=SRGBColorSpace;
  if(folha)folha.colorSpace=SRGBColorSpace;
  if(casca)casca.colorSpace=SRGBColorSpace;
  for(const t of [casca,normal])if(t)t.wrapS=t.wrapT=RepeatWrapping;
  const materiais=[];
  let inicio=0;
  for(const [k,lote] of lotes.entries()){
    if(!lote.length)continue;
    idx.set(lote,inicio);
    g.addGroup(inicio,lote.length,materiais.length);
    inicio+=lote.length;
    if(k===3){
      materiais.push(new MeshStandardMaterial({name:'Folhas internas',side:DoubleSide,
        vertexColors:true,map:ramagem??texturaInterior(ficha.perfilMata),alphaTest:.32,roughness:.8}));
      continue;
    }
    materiais.push(new MeshStandardMaterial({
      name:['Estrutura','Folhas','Casca'][k],vertexColors:true,side:DoubleSide,
      alphaTest:(k===1 && ficha.foto && folha) ? .4 : 0,roughness:k===1 ? .59 : .9,map:[null,folha,casca][k]??null,normalMap:k===2?normal??null:null
    }));
  }
  const planta=new Mesh(g,materiais);
  planta.name=ficha.taxon;
  planta.userData={chave,bromelia,nome:ficha.nome,fonte:ficha.url,creditos:'CREDITOS.md'};
  return planta;
}

// Os arquivos WebP acompanham o pacote instalado. O consumidor pode servir
// texturas/ por outro endereço, inclusive quando usa um empacotador.
import {TextureLoader} from 'three';
export async function carregarPlanta(chave,{variante=0,lod=0,base=new URL('./texturas/',import.meta.url)}={}){
  if(!especies.some(e=>e.chave===chave))throw new RangeError('Espécie desconhecida');
  const loader=new TextureLoader();
  const tipos=lod?['casca','ramagem']:chave.startsWith('guia-')||chave==='mata-29'?['folha']:['folha','casca','normal'];
  const mapas={};
  const resultados=await Promise.allSettled(tipos.map(async tipo=>{
    const nome=chave+(tipo==='folha'?'':'-'+tipo)+'.webp';
    const t=await loader.loadAsync(new URL(nome,base).href);
    t.flipY=false;
    mapas[tipo]=t;
  }));
  try{
    for(const resultado of resultados)if(resultado.status==='rejected')throw resultado.reason;
    return criarPlanta(chave,{variante,lod,...mapas});
  }catch(erro){
    for(const t of Object.values(mapas))t.dispose();
    throw erro;
  }
}

// No ipê o gerador conserva dois planos cruzados por broto. Na figueira
// restam os planos do cipó. Usar só os eixos da grade original, antes de
// limparGeometria reordenar os vértices e eliminar os planos sem índices.
function substituirCartoes(g,ipe){
  const {position,uv,aV}=g.attributes;
  const ponto=i=>new Vector3().fromBufferAttribute(position,i);
  const extras={position:[],normal:[],uv:[],cor:[],aV:[]},indices=[];
  const inicio=()=>position.count+extras.position.length/3;
  const madeira=[];
  if(ipe)for(let i=0;i<position.count;i++){
    if(Math.round(aV.getX(i)*255/60)===1)madeira.push(ponto(i));
  }
  function vertice(p,u,v,cor,luz){
    extras.position.push(p.x,p.y,p.z);
    extras.normal.push(0,0,0); // a limpeza calcula a normal pela superfície
    extras.uv.push(u,v);
    extras.cor.push(...cor);
    extras.aV.push(180,0,0,Math.round(255*luz));
  }
  function faixa(q,n){
    for(let i=q;i<q+n;i++)indices.push(i,i+1,i+n+1,i+1,i+n+2,i+n+1);
  }
  function tubo(base,eixo,lado,altura,flor,luz){
    const n=flor?20:3,normal=new Vector3().crossVectors(eixo,lado).normalize();
    const aneis=flor?[[0,.075],[.68,.16],[1,.42]]:[[0,.005],[1,.003]];
    for(const [t,r] of aneis){
      const q=inicio();
      for(let i=0;i<=n;i++){
        const a=i*2*Math.PI/n,raio=flor?r*altura*(t===1?.88+.12*Math.cos(5*a):1):r;
        const p=base.clone().addScaledVector(eixo,(t===1&&flor?t+.055*Math.cos(5*a):t)*altura)
          .addScaledVector(lado,raio*Math.cos(a)).addScaledVector(normal,raio*Math.sin(a));
        vertice(p,t,i/n,flor?(t===.68&&i%4===0?[143,51,16]:[180,92+65*t,22]):[87,73,44],luz);
      }
      if(t)faixa(q-n-1,n);
    }
  }
  for(let i=0;i<position.count;){
    if(aV.getX(i)!==0){i++;continue}
    // A primeira linha de uma grade dobrada tem três pontos, a plana dois.
    const colunas=uv.getY(i+2)===uv.getY(i)?3:2;
    const linhas=Math.abs(uv.getY(i+colunas)-uv.getY(i))<.2?3:2;
    const q=i;
    i+=colunas*linhas;
    if(colunas===2)continue;
    const a=ponto(q+1),b=ponto(i-2),eixo=b.clone().sub(a),L=eixo.length();
    eixo.normalize();
    const lado=ponto(q+2).sub(ponto(q)).normalize();
    const normal=new Vector3().crossVectors(eixo,lado).normalize();
    const base=ipe?a.lerp(b,.5):a,luz=aV.getW(q);
    if(ipe){
      // Os ramos finos do atlas não têm tubo. Ligar o broto ao galho.
      let pe=madeira[0],dist=Infinity;
      for(const p of madeira){
        const d=p.distanceToSquared(base);
        if(d<dist){pe=p;dist=d}
      }
      const haste=base.clone().sub(pe);
      if(dist>0)tubo(pe,haste.normalize(),new Vector3().crossVectors(haste,normal).normalize(),Math.sqrt(dist),false,luz);
    }
    const flor=ipe&&Math.floor(uv.getX(q)*4)===2&&Math.floor(uv.getY(q)*4)===3;
    for(let k=0;k<(ipe?5:1);k++){
      const angulo=ipe?(k-2)*.57:0;
      const dir=eixo.clone().applyAxisAngle(normal,angulo);
      const transversal=lado.clone().applyAxisAngle(normal,angulo);
      if(flor){
        dir.addScaledVector(normal,k%2?.45:-.28).normalize();
        tubo(base,dir,transversal,L*(.19+.04*(k%3)),true,luz);
        continue;
      }
      const comprimento=L*(ipe?.42-.06*Math.abs(k-2):1);
      for(let j=0;j<=6;j++){
        const t=j/6,w=.01+Math.sin(Math.PI*t)**.7;
        const centro=base.clone().addScaledVector(dir,t*comprimento)
          .addScaledVector(normal,-.14*t*t*comprimento);
        const inicioLinha=inicio();
        for(let r=-1;r<=1;r++){
          const p=centro.clone().addScaledVector(transversal,r*w*comprimento*.21)
            .addScaledVector(normal,Math.abs(r)*w*comprimento*.035);
          vertice(p,2+t,.5+.47*r*w,[64,98,38],luz);
        }
        if(j)faixa(inicioLinha-3,2);
      }
    }
  }
  if(!indices.length)return;
  for(const [nome,dados] of Object.entries(extras)){
    const attr=g.attributes[nome],array=new attr.array.constructor(attr.array.length+dados.length);
    array.set(attr.array);
    array.set(dados,attr.array.length);
    g.setAttribute(nome,new BufferAttribute(array,attr.itemSize,attr.normalized));
  }
  for(const i of g.index.array)if(aV.getX(i)!==0)indices.push(i);
  g.setIndex(indices);
}
