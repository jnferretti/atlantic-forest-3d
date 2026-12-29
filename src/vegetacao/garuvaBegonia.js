// Begonia garuvae L.B.Sm. & R.C.Sm. — estudo de forma, em metros.
// Medidas florais, flores estaminadas e coleta de Monte Crista: Jaramillo Villada,
// Sinopse taxonômica de Begonia no Sul do Brasil, 2017, pp. 44–45.
// https://repositorio.ufsc.br/xmlui/handle/123456789/186136
// Proporção da lâmina conforme o isótipo de Monte Crista (HB000009306).
// Altura, cores e distribuição dos ramos são ilustrativas.
import * as THREE from 'three';
import {rng} from './folhas.js';

const {sin,cos,PI}=Math,volta=2*PI;
const V=(...args)=>new THREE.Vector3(...args),alto=V(0,1,0);
const radial=a=>V(cos(a),0,sin(a)),cor=n=>new THREE.Color(n);
const verde=cor(0x3b6d35),lima=cor(0xa6b65e),vinho=cor(0x914631);
const creme=cor(0xfff2d9),branco=cor(0xfffdf8),ouro=cor(0xffbd21);

// Agrupar por acabamento para desenhar nervuras e detalhes sem centenas de meshes.
class Superficie {
  p=[]; foto=[]; c=[]; i=[]; ramos=[];
  ponto(pos,tom,ganho=1){
    this.p.push(pos.x,pos.y,pos.z);
    this.c.push(tom.r*ganho,tom.g*ganho,tom.b*ganho);
  }
  grade(n,m,voltar=false){
    const base=this.p.length/3-(n+1)*(m+1);
    for(let j=0;j<n;j++)for(let k=0;k<m;k++){
      const a=base+j*(m+1)+k,b=a+m+1;
      if(voltar)this.i.push(a,b,a+1,a+1,b,b+1);
      else this.i.push(a,a+1,b,a+1,b+1,b);
    }
  }
  tubo(P,r0,r1,tom,lados=5){
    const n=P.length-1;
    let e;
    for(let j=0;j<=n;j++){
      const d=P[Math.min(j+1,n)].clone().sub(P[Math.max(0,j-1)]).normalize();
      e??=Math.abs(d.y)<.9?alto.clone():V(1,0,0);
      e.addScaledVector(d,-e.dot(d)).normalize();
      const f=V().crossVectors(d,e),r=r0+(r1-r0)*j/n;
      for(let k=0;k<=lados;k++){
        const a=k*volta/lados;
        this.ponto(P[j].clone().addScaledVector(e,r*cos(a)).addScaledVector(f,r*sin(a)),tom,.79+.21*j/n);
      }
    }
    this.grade(n,lados);
  }
  anexar(grupo,nome,rugosidade){
    const geo=new THREE.BufferGeometry();
    geo.userData.ramos=this.ramos;
    geo.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    if(this.foto.length)geo.setAttribute('uvFoto',new THREE.Float32BufferAttribute(this.foto,2));
    geo.setIndex(this.i);geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:rugosidade});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=nome;mesh.castShadow=true;mesh.receiveShadow=true;
    grupo.add(mesh);
  }
}

function escama(M,p,n,d,L,W){
  const lado=V().crossVectors(n,d).normalize();
  const meio=p.clone().addScaledVector(n,.00012).addScaledVector(d,L*.58);
  const fim=p.clone().addScaledVector(n,.00016).addScaledVector(d,L);
  const i=M.p.length/3;
  M.ponto(p,vinho);M.ponto(meio.clone().addScaledVector(lado,W),lima);
  M.ponto(meio.addScaledVector(lado,-W),lima);M.ponto(fim,creme,.63);
  M.i.push(i,i+1,i+2,i+2,i+1,i+3);
}

function folha({limbo,veias},pe,a,L,W,idade,R){
  const d=radial(a),lado=radial(a+PI/2),sinal=R()<.5?-1:1;
  const fase=volta*R(),torce=.44*(R()-.5);
  const tom=verde.clone().lerp(lima,.08+.34*idade+.11*R());
  const avesso=tom.clone().lerp(vinho,.24).lerp(lima,.15);
  // A posição sobre o limbo é compartilhada com as nervuras. As duas
  // margens têm larguras distintas e a mais larga recua junto ao pecíolo.
  function pos(t,u){
    const s=u*sinal;
    const dentes=1+.05*cos(44*PI*t+fase)*Math.abs(u)**3;
    const w=W*.5*(.018+sin(PI*t)**.78*(1.18-.42*t))*dentes;
    const x=L*t-w*.25*u*u*(1+.8*s);
    const z=w*u*(1+.28*s)+sinal*L*.022*sin(PI*t);
    const h=L*t*(.17+.42*idade-(.46+.14*sin(fase))*t)
      +w*(.19*Math.abs(u)+torce*u+.066*u*u*sin(12*t+fase));
    return pe.clone().addScaledVector(d,x).addScaledVector(lado,z).addScaledVector(alto,h);
  }
  const N=56,B=12,base=limbo.p.length/3;
  for(let face=0;face<2;face++){
    for(let j=0;j<=N;j++)for(let k=0;k<=B;k++){
      const t=j/N,u=2*k/B-1,p=pos(t,u);
      p.y-=face*.00014;
      const nervo=Math.exp(-Math.abs(u)*14),borda=Math.abs(u)**8;
      const c=(face?avesso:tom).clone().lerp(lima,nervo*.26+borda*.16);
      const pigmento=.93+.07*sin(9*t+fase+u)+.03*sin(30*t+7*u)+.06*R();
      limbo.foto.push(t,k/B);
      limbo.ponto(p,c,pigmento*(.83+.23*t));
    }
    limbo.grade(N,B,!!face);
  }
  const salto=(N+1)*(B+1);
  for(let j=0;j<N;j++)for(const k of [0,B]){
    const i=base+j*(B+1)+k,b=i+B+1;
    limbo.i.push(i,b,i+salto,b,b+salto,i+salto);
  }
  for(const j of [0,N])for(let k=0;k<B;k++){
    const i=base+j*(B+1)+k;
    limbo.i.push(i,i+salto,i+1,i+1,i+salto,i+1+salto);
  }
  // Tricomas simulados por lâminas curtas. Assentar sobre triângulos reais
  // impede que as escamas flutuem na borda dentada.
  for(let j=0;j<88;j++){
    const face=j%2,idx=base+face*salto+Math.floor(R()*N)*(B+1)+Math.floor(R()*B);
    const p=V().fromArray(limbo.p,idx*3);
    const du=V().fromArray(limbo.p,(idx+1)*3).sub(p);
    const dt=V().fromArray(limbo.p,(idx+B+1)*3).sub(p);
    p.addScaledVector(du,.31).addScaledVector(dt,.32);
    const normal=V().crossVectors(du,dt).normalize().multiplyScalar(face?-1:1);
    escama(veias,p,normal,dt.normalize(),.00055,.00016);
  }
  const clara=tom.clone().lerp(lima,.62);
  const caminho=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  veias.tubo(caminho(28,t=>pos(t*.99,0)),.00049,.000055,clara);
  for(const sd of [-1,1]){
    for(let j=0;j<6;j++){
      const inicio=.013+.127*j+(sd>0?.022:0);
      const trecho=.31-.025*j;
      veias.tubo(caminho(8,t=>pos(inicio+trecho*t,sd*.92*t**.76)),.00017,.000034,clara,3);
    }
    // Cílios na margem. A escala é ligeiramente ampliada para a lupa.
    for(let j=1;j<26;j++){
      const p=pos(j/28,sd);
      const ponta=p.clone().addScaledVector(lado,sd*(.00036+.0004*R())).addScaledVector(d,.0004);
      veias.tubo([p,ponta],.000049,.000009,lima,3);
    }
  }
}

function flor({florais,veias},p,a,R){
  const n=radial(a).addScaledVector(alto,.27+.82*R()).normalize();
  const x=radial(a+PI/2),z=V().crossVectors(n,x),fase=R()*PI;
  for(let k=0;k<4;k++){
    const b=fase+k*PI/2,d=x.clone().multiplyScalar(cos(b)).addScaledVector(z,sin(b));
    const lat=V().crossVectors(d,n),L=k%2?.007:.010,W=k%2?.002:.013;
    for(let j=0;j<=12;j++){
      const t=j/12,w=W*.5*(.024+sin(PI*t)**(k%2?.73:.5))*(.76+.43*t);
      for(let i=-5;i<=5;i++){
        const u=i/5;
        const h=.43*t-.37*t*t+.10*u*u*t+.038*sin(u*6+b)*t*t+.09*(k%2)*t;
        const v=p.clone().addScaledVector(d,L*t).addScaledVector(lat,w*u).addScaledVector(n,L*h);
        florais.ponto(v,creme.clone().lerp(branco,t),.87+.09*t+.035*cos(12*u));
      }
    }
    florais.grade(12,10);
  }
  for(let j=0;j<13;j++){
    const b=j*2.4,r=.0017*Math.sqrt(j/13);
    const meio=p.clone().addScaledVector(n,.0021+.0007*R())
      .addScaledVector(x,r*cos(b)).addScaledVector(z,r*sin(b));
    veias.tubo([p,meio],.00016,.00013,ouro,4);
    const ponta=meio.clone().addScaledVector(n,.00093);
    veias.tubo([meio,meio.clone().lerp(ponta,.45),ponta],.00034,.00024,ouro);
  }
}

function cimeira(M,pe,a,R){
  const eixo=radial(a),lado=radial(a+PI/2);
  let p=pe;
  // Quatro nós. Os pedicelos laterais terminam em flores ou botões.
  for(let i=0;i<4;i++){
    const q=p.clone().addScaledVector(alto,i?.015:.063).addScaledVector(eixo,i?.007:.025);
    M.hastes.tubo([p,q],.0013-i*.00024,.00106-i*.00024,verde.clone().lerp(lima,.55));
    for(const sd of [-1,1]){
      const ponta=q.clone().addScaledVector(lado,sd*(.028-.004*i)).addScaledVector(alto,.009+.009*R())
        .addScaledVector(eixo,.005+.011*R());
      M.hastes.tubo([q,ponta],.00055,.00032,lima);
      if(i<3)flor(M,ponta,a+sd*(.7+R()),R);
      else{
        const final=ponta.clone().addScaledVector(alto,.005);
        M.florais.tubo([ponta.clone().lerp(final,.46),final],.0023,.00019,creme,8);
        M.florais.tubo([ponta,ponta.clone().lerp(final,.46)],.0004,.0023,creme,8);
      }
    }
    p=q;
  }
}

export function criar(){
  const grupo=new THREE.Group(),R=rng(2442);
  grupo.name='Begonia garuvae';
  const M={hastes:new Superficie(),limbo:new Superficie(),veias:new Superficie(),florais:new Superficie()};
  const raiz=V(),origens=[raiz];
  for(let ramo=0;ramo<3;ramo++){
    for(const lote of Object.values(M))lote.ramos.push(lote.p.length/3);
    let p=origens[ramo];
    const n=ramo?7:11,a=ramo===1?.68:3.5;
    for(let i=0;i<n;i++){
      const u=i/n,b=i*2.4+ramo*1.73;
      const q=p.clone().addScaledVector(alto,.028+.009*R()).addScaledVector(radial(b),.0035)
        .addScaledVector(radial(a),ramo?.015*(1-u)+.004:.001);
      M.hastes.tubo([p,q],.0036-.0022*u,.0036-.0022*(i+1)/n,vinho.clone().lerp(verde,u*.68),9);
      if(!ramo&&(i===1||i===3))origens.push(q);
      if(ramo||i>1){
        const pe=q.clone().addScaledVector(radial(b),.008+.004*R()).addScaledVector(alto,.005);
        M.hastes.tubo([q,pe],.00113,.00074,vinho.clone().lerp(lima,.46));
        const eixo=pe.clone().sub(q).normalize();
        for(let k=0;k<14;k++){
          const normal=radial(b+PI/2).applyAxisAngle(eixo,k*2.4);
          const t=k/16;
          const ponto=q.clone().lerp(pe,t).addScaledVector(normal,.00091-.00032*t);
          escama(M.veias,ponto,normal,eixo,.00085,.00031);
        }
        const L=.068-.025*u*u+.006*R();
        folha(M,pe,b+.48,L,L/(3.45+.26*R()),u,R);
      }
      p=q;
    }
    if(ramo!==2)cimeira(M,p,ramo?.68:2.3,R);
  }
  M.hastes.anexar(grupo,'Caules e pecíolos',.73);
  M.limbo.anexar(grupo,'Lâminas assimétricas',.49);
  M.veias.anexar(grupo,'Nervuras, cílios e estames',.63);
  M.florais.anexar(grupo,'Flores estaminadas e botões',.59);
  const centro=new THREE.Box3().setFromObject(grupo).getCenter(V());
  for(const mesh of grupo.children){
    mesh.geometry.translate(-centro.x,-centro.y,-centro.z);
    mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();
  }
  return grupo;
}
