import {mostrarReferenciaCasca} from '../src/vegetacao/referenciasCasca.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {criarPlanta,criarVento} from '../index.mjs';
import {regionais} from '../src/vegetacao/regionais.js';
const $=id=>document.getElementById(id);
const renderer=new T.WebGLRenderer({antialias:true,canvas:$('mata')});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
const cena=new T.Scene(), camera=new T.PerspectiveCamera(42,1,.06,130);
cena.background=new T.Color(0xe1edee);
cena.fog=new T.Fog(0xd1e1da,10,68);
const controles=new OrbitControls(camera,renderer.domElement);
controles.maxPolarAngle=Math.PI*.515;
controles.maxDistance=44;
const sol=new T.DirectionalLight(0xffedc6,3.7);
sol.position.set(-14,22,9);
sol.castShadow=true;
sol.shadow.mapSize.set(2048,2048);
Object.assign(sol.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.2,far:65});
sol.shadow.normalBias=.028;
sol.shadow.bias=-.00018;
cena.add(sol,new T.HemisphereLight(0xe4f2ff,0xbbae82,1.78));
let seed=831;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const luzLateral=new T.DirectionalLight(0xffefd1,1.05);
luzLateral.position.set(7,4,-8);
cena.add(luzLateral);
const terreno=new T.PlaneGeometry(145,145,150,150).rotateX(-Math.PI/2);
const pontos=terreno.attributes.position,cores=[];
for(let i=0;i<pontos.count;i++){
  const x=pontos.getX(i),z=pontos.getZ(i),d=Math.hypot(x,z);
  pontos.setY(i,-.045+Math.min(1,d/10)*(.32*Math.sin(x*.6)*Math.cos(z*.39)+rand()*.09));
  cores.push(...new T.Color(0x626339).multiplyScalar(.38+.63*rand()).toArray());
}
terreno.setAttribute('color',new T.Float32BufferAttribute(cores,3));
terreno.computeVertexNormals();
const solo=new T.Mesh(terreno,new T.MeshStandardMaterial({vertexColors:true}));
solo.receiveShadow=true;
cena.add(solo);
const folhas=[],tons=[];
for(let i=0;i<29000;i++){
  const a=rand()*6.283,d=rand()*21,x=Math.sin(a)*d,z=Math.cos(a)*d;
  const y=-.045+Math.min(1,d/10)*(.32*Math.sin(x*.6)*Math.cos(z*.39)+.04);
  const h=(.08+rand()**3*.46)*(.55+.45*Math.sin(x*1.8+z*.7)),w=.012+.03*rand();
  const c=new T.Color(rand()<.14?0xb59352:0x829340).multiplyScalar(.45+rand()*.6);
  for(let k=0;k<3;k++){
    const b=rand()*6.28,u=w*Math.cos(b),v=w*Math.sin(b);
    folhas.push(x-u,y-.055,z-v,x+u,y-.055,z+v,x+v*6,y+h*rand(),z-u*6);
    tons.push(...c.clone().multiplyScalar(.23).toArray(),...c.clone().multiplyScalar(.38).toArray(),...c.toArray());
  }
}
const capim=new T.BufferGeometry();
capim.setAttribute('position',new T.Float32BufferAttribute(folhas,3));
capim.setAttribute('color',new T.Float32BufferAttribute(tons,3));
capim.computeVertexNormals();
const relva=new T.Mesh(capim,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
relva.receiveShadow=true;
cena.add(relva);
const loader=new T.TextureLoader();
function carregar(e,lod){
  const mapas={};
  for(const tipo of lod?['casca','ramagem']:['folha','casca','normal']){
    const t=loader.load(window.fotos[e.perfilMata][tipo],()=>desenhar(true));
    t.flipY=false;
    mapas[tipo]=t;
  }
  return criarPlanta(e.chave,{lod,...mapas});
}
const fundo=new T.Group();
for(const id of [0,4,5,7,12,15,18]){
  const e=regionais[id],p=carregar(e,2);
  const lote=new T.InstancedMesh(p.geometry,p.material,23);
  for(let i=0;i<lote.count;i++){
    const a=rand()*Math.PI*2,d=17+rand()*40;
    const m=new T.Object3D();
    m.position.set(Math.sin(a)*d,-.36,Math.cos(a)*d);
    if(Math.abs(m.position.x)<13&&m.position.z>0)m.position.z*=-1;
    m.rotation.y=rand()*6.28;
    m.scale.setScalar(.75+rand()*.65);
    m.updateMatrix();
    lote.setMatrixAt(i,m.matrix);
  }
  lote.castShadow=true;
  fundo.add(lote);
}
cena.add(fundo);
const ventoFundo=criarVento(fundo);
let planta,vento,quadro=0,ultima=-Infinity;
function desenhar(sombra=false){
  if(sombra)renderer.shadowMap.needsUpdate=true;
  if(!quadro)quadro=requestAnimationFrame(t=>{
    quadro=0;
    const f=Number($('vento').value);
    vento?.atualizar(t/1000,f);
    ventoFundo.atualizar(t/1000,f);
    if(f&&t-ultima>150){renderer.shadowMap.needsUpdate=true;ultima=t}
    renderer.render(cena,camera);
    if(f)desenhar();
  });
}
function mostrar(){
  if(planta){
    vento.dispose();
    cena.remove(planta);
    planta.geometry.dispose();
    for(const m of planta.material){

      m.map?.dispose();m.normalMap?.dispose();m.dispose();
    }
  }
  const e=regionais[+$('especie').value];
  planta=carregar(e,+$('nivel').value);
  planta.castShadow=planta.receiveShadow=true;
  cena.add(planta);
  vento=criarVento(planta);
  $('taxon').textContent=e.taxon+' · '+e.familia+(e.fotoCasca?.grau==='needs_id'?' · Identificação da casca pendente':'');
  $('fonte').href=e.url;
  mostrarReferenciaCasca(document.getElementById('referencia-casca'),e.perfilMata);
  $('foto').src=window.referencias[e.chave];
  $('foto').alt=e.taxon;
  $('autor').textContent=e.foto.autor+' · '+e.foto.licenca+' ↗';
  $('autor').href=e.foto.url;
  $('origem').textContent=e.limites;
  $('vista').options[1].disabled=!planta.userData.bromelia;
  if(!planta.userData.bromelia)$('vista').value='inteira';
  enquadrar();
}
function enquadrar(){
  const e=regionais[+$('especie').value];
  const h=e.H;
  cena.fog.near=h*1.37;
  cena.fog.far=cena.fog.near+44;
  controles.target.set(0,h*.5,0);
  camera.position.set(1.5,h*.35,h*1.7*Math.max(1,.83/camera.aspect));
  if($('vista').value==='casca'){
    const p=new T.Vector3().fromArray(planta.userData.bromelia);
    controles.target.copy(p).y+=.14;
    camera.position.copy(p).add(new T.Vector3(.57,.39,1.42).multiplyScalar(Math.max(1,.87/camera.aspect)));
  }
  controles.update();
  desenhar(true);
}
function ajustar(){
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  desenhar(true);
}
for(const [i,e] of regionais.entries())$('especie').add(new Option(e.nome,i));
$('especie').onchange=$('nivel').onchange=mostrar;
$('vista').onchange=enquadrar;
$('luz').onchange=()=>{
  const contra=$('luz').checked;
  sol.position.set(-14,contra?11:22,contra?-18:9);
  sol.color.setHex(contra?0xffd394:0xffedc6);
  desenhar(true);
};
$('vento').oninput=()=>desenhar(true);
if(matchMedia('(prefers-reduced-motion: reduce)').matches)$('vento').value=0;
controles.addEventListener('change',()=>desenhar());
window.onresize=ajustar;
ajustar();
mostrar();
