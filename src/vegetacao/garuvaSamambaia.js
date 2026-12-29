// Nephrolepis cordifolia. Exemplar em metros, com a base exposta para o visor.
// Flora of New Zealand IV, Nephrolepis cordifolia e Australian Tropical Ferns
// and Lycophytes (Field et al.) orientam o perfil das pinas e dos estolões.
import * as T from 'three';
import {rng} from './folhas.js';

const V=(...p)=>new T.Vector3(...p);
const {sin,cos,PI}=Math;

// Uma malha por material, inclusive para os detalhes menores.
function lote(){
  const p=[],c=[],uv=[],idx=[];
  function ponto(v,cor,luz=1,u=0,w=0){
    p.push(v.x,v.y,v.z);
    c.push(cor.r*luz,cor.g*luz,cor.b*luz);
    uv.push(u,w);
    return p.length/3-1;
  }
  function quad(a,b,d,e){
    idx.push(a,b,d,b,e,d);
  }
  function malha(nome,map=null){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    if(map){
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setAttribute('uvFoto',g.attributes.uv);
    }
    g.setIndex(idx);
    g.computeVertexNormals();
    const m=new T.MeshStandardMaterial({vertexColors:true,map,side:T.DoubleSide,roughness:map ? .68 : .9});
    m.name=nome;
    const obj=new T.Mesh(g,m);
    obj.name=nome;
    return obj;
  }
  return {ponto,quad,idx,malha};
}

// Nervura central e secundárias bifurcadas, sem dependência de canvas.
function nervuras(){
  const dados=new Uint8Array(256*96*4),R=rng(745);
  for(let y=0;y<96;y++)for(let x=0;x<256;x++){
    const t=x/255,h=Math.abs(y/95*2-1);
    const fase=t*12-.72*h+.16*h*h+(y<48 ? .35 : 0);
    const nervo=a=>Math.exp(-430*(a-Math.round(a))**2);
    const veia=Math.max(nervo(fase),nervo(fase+Math.max(0,h-.32)*.73));
    const centro=Math.exp(-420*h*h)*(1-.7*t);
    const l=197+R()*13+20*veia+14*h**5;
    dados.set([l+42*centro,l+27*centro,l-16*centro,255],4*(256*y+x));
  }
  const mapa=new T.DataTexture(dados,256,96);
  mapa.generateMipmaps=true;
  mapa.minFilter=T.LinearMipmapLinearFilter;
  mapa.magFilter=T.LinearFilter;
  mapa.anisotropy=4;
  mapa.needsUpdate=true;
  return mapa;
}

function tubo(linha,ps,raio,cor,n=6){
  let eixo=Math.abs(ps[1].x-ps[0].x)>.8*ps[1].distanceTo(ps[0])?V(0,1,0):V(1,0,0);
  for(let j=0;j<ps.length;j++){
    const t=j/(ps.length-1);
    const tang=ps[Math.min(j+1,ps.length-1)].clone().sub(ps[Math.max(0,j-1)]).normalize();
    const b=V().crossVectors(tang,eixo).normalize();
    eixo=V().crossVectors(b,tang);
    for(let k=0;k<n;k++){
      const a=k*2*PI/n,r=raio(t);
      const v=ps[j].clone().addScaledVector(eixo,r*cos(a)).addScaledVector(b,r*sin(a));
      const i=linha.ponto(v,cor(t),.89+.11*cos(a));
      const s=k===n-1?i+1-n:i+1;
      if(j)linha.quad(i-n,s-n,i,s);
    }
  }
}

function pina(folhas,soros,R,pe,eixo,lado,cima,L,W,tom,fertil){
  const dobra=.14+.17*R(),queda=.12+.18*R(),giro=.36*R()-.18;
  const luz=.88+.23*R(),avanco=.06+.15*R();
  const ferrugem=new T.Color(0xb17735);
  const perfil=[.34,.86,1,.95,.99,.92,.97,.91,.95,.88,.93,.86,.9,.82,.85,.74,.73,.53,.09];
  for(let j=0;j<perfil.length;j++){
    const u=j/(perfil.length-1);
    const meio=pe.clone().addScaledVector(lado,L*u)
      .addScaledVector(eixo,L*u*(avanco+.1*u))
      .addScaledVector(cima,L*u*(.14-queda*u));
    for(let k=-1;k<=1;k++){
      // A aurícula acroscópica recobre a raque apenas do lado apical.
      const orelha=k===1?Math.max(0,1-j/4):0;
      const w=W*.5*perfil[j];
      const v=meio.clone().addScaledVector(eixo,k*w+orelha*W*.43)
        .addScaledVector(lado,-orelha*W*.26)
        .addScaledVector(cima,w*(Math.abs(k)*dobra+k*giro)+orelha*.00035);
      const i=folhas.ponto(v,tom,luz*(.74+.29*Math.sqrt(u)),u,(k+1)/2);
      if(j&&k>-1)folhas.quad(i-4,i-1,i-3,i);
      if(fertil&&k&&j>=3&&j<=15&&j%2){
        const transversal=v.clone().sub(meio).normalize().multiplyScalar(k);
        const longitudinal=lado.clone().addScaledVector(eixo,avanco+.2*u)
          .addScaledVector(cima,.14-2*queda*u).normalize();
        const centro=meio.clone().lerp(v,.56).addScaledVector(cima,-.00018);
        const q=soros.ponto(centro,ferrugem,.78);
        for(let a=0;a<7;a++){
          const ang=a*2*PI/7;
          soros.ponto(centro.clone().addScaledVector(longitudinal,.00055*cos(ang))
            .addScaledVector(transversal,.00039*sin(ang)),ferrugem,1+.2*sin(ang));
          soros.idx.push(q,q+1+a,q+1+(a+1)%7);
        }
      }
    }
  }
}

export function criar(){
  const grupo=new T.Group(),R=rng(148606);
  grupo.name='Nephrolepis cordifolia';
  const folhas=lote(),hastes=lote(),soros=lote();
  const castanho=new T.Color(0x684326),palha=new T.Color(0xb08b4b);
  const esfera=new T.SphereGeometry(1,14,10);
  function nodulo(p,r,h,cor){
    const pos=esfera.attributes.position;
    const indices=[];
    for(const j of esfera.index.array){
      if(indices[j]===undefined){
        const v=V().fromBufferAttribute(pos,j);
        const rugoso=1+.042*sin(18*v.x+7*v.y)*cos(21*v.z);
        indices[j]=hastes.ponto(v.multiply(V(r,h,r)).multiplyScalar(rugoso).add(p),cor,.68+.42*R());
      }
      hastes.idx.push(indices[j]);
    }
  }
  nodulo(V(0,-.009,0),.018,.026,castanho);
  for(let i=0;i<21;i++){
    const a=i*2.4,d=.032+R()*.066,h=.025+.043*R();
    const ps=Array.from({length:14},(_,j)=>{
      const t=j/13,b=a+.19*sin(6*t+i);
      return V(d*t*cos(b),-.012-h*t+.005*sin(t*8),d*t*sin(b));
    });
    tubo(hastes,ps,t=>(i<6 ? .0011 : .00062)*(1-.78*t),()=>castanho,5);
    if(i<6)nodulo(ps[9+i%4],.0055+.0017*R(),.0072,palha.clone().lerp(castanho,R()*.6));
  }
  esfera.dispose();

  const verde=new T.Color(0x467a33),lima=new T.Color(0x94b94b);
  for(let f=0;f<15;f++){
    const idade=f/14,a=f*2.39996+.29*R(),fora=V(cos(a),0,sin(a));
    const lateral=V(-sin(a),0,cos(a));
    const L=.48+.15*R()+.065*sin(idade*PI),inicio=.15+.05*R();
    const arco=.35+2.04*idade+.24*R(),torcao=.8*R()-.4;
    const ps=[fora.clone().multiplyScalar(.003+.011*idade)];
    for(let j=1;j<=100;j++){
      const t=(j-.5)/100,b=.024+.23*idade+arco*t**1.27;
      const dir=fora.clone().multiplyScalar(sin(b)).setY(cos(b))
        .addScaledVector(lateral,.135*sin(6*t+a)).normalize();
      ps.push(ps.at(-1).clone().addScaledVector(dir,L/100));
    }
    const raque=new T.Color(0xa9b558);
    tubo(hastes,ps,t=>.00155-.00131*t,t=>castanho.clone().lerp(raque,Math.min(1,t*4)),7);
    const tom=verde.clone().lerp(lima,.72*(1-idade)**3+.13*R());
    const pares=Math.round(L*(1-inicio)/.0076);
    const largura=.022+.008*R();
    for(let i=0;i<pares*2;i++){
      const s=(i+.1*R())/(pares*2);
      const t=inicio+(1-inicio)*(1-(1-s)**1.18);
      const j=Math.floor(t*100),pe=ps[j].clone().lerp(ps[j+1],100*t-j);
      const eixo=ps[j+1].clone().sub(ps[j]).normalize();
      const cima=V().crossVectors(lateral,eixo).normalize()
        .applyAxisAngle(eixo,torcao+.38*sin(5*t+a));
      const lado=V().crossVectors(eixo,cima).multiplyScalar(i%2?1:-1);
      const forma=(.51+.49*Math.min(1,s*5))*(1-.94*s**5);
      pina(folhas,soros,R,pe,eixo,lado,cima,largura*forma*(.94+.1*R()),
        .0091*Math.sqrt(forma),tom,f%4===2&&s>.25&&s<.84);
    }
    for(let i=0;i<37;i++){
      const j=Math.floor(R()**2*18),ang=i*2.4;
      const dir=V(cos(ang),0,sin(ang)),b=V(-dir.z,0,dir.x);
      const p=ps[j].clone().addScaledVector(dir,.0012);
      const q=hastes.ponto(p.clone().addScaledVector(b,-.00046),castanho);
      hastes.ponto(p.addScaledVector(b,.00046),castanho);
      hastes.ponto(p.clone().addScaledVector(dir,.0014).add(V(0,.002+.003*R(),0)),palha);
      hastes.idx.push(q,q+1,q+2);
    }
  }
  grupo.add(folhas.malha('Pinas',nervuras()),hastes.malha('Rizoma, estolões, tubérculos e raques'),soros.malha('Soros'));
  const centro=new T.Box3().setFromObject(grupo).getCenter(V());
  for(const {geometry:g} of grupo.children){
    g.translate(-centro.x,-centro.y,-centro.z);
    g.computeBoundingSphere();
  }
  return grupo;
}
