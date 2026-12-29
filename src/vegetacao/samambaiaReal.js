// Frondes de perto. Os eixos em centímetros são os mesmos do modelo distante.
// Os dois primeiros números de cada registro identificam a curva.
import {CatmullRomCurve3,Vector3,Color} from 'three';
import eixos from './samambaia.json' with {type:'json'};
import {rng} from './folhas.js';

const V=(...a)=>new Vector3(...a);
const cor=hex=>new Color(hex).toArray();
const {sin,cos,PI}=Math;
const nova=cor(0x91b64c),adulta=cor(0x548237),velha=cor(0x788347);
const base=cor(0x5e4922),verde=cor(0x769535);
const mistura=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

// Vinco em V, bordas assimétricas e ponta recurvada. A coordenada U
// identifica uma lâmina sólida e cresce da inserção até a extremidade.
function pina(M,pe,dir,normal,L,W,tom,flex,fase,ao,R){
  const q=M.p.length/3,lado=V().crossVectors(dir,normal).normalize();
  const giro=R()*.6-.3,dobra=.13+.22*R(),queda=.12+.23*R();
  const perfil=[.21,.92,1,.67,.035];
  for(let j=0;j<=4;j++){
    const t=j/4,barriga=sin(PI*t);
    const centro=pe.clone().addScaledVector(dir,L*t)
      .addScaledVector(normal,L*t*(.13-queda*t))
      .addScaledVector(lado,W*barriga*(.12+.27*giro));
    for(let i=-1;i<=1;i++){
      const w=perfil[j]*W*.5*(1+i*giro*.35);
      const p=centro.clone().addScaledVector(lado,i*w)
        .addScaledVector(normal,w*(Math.abs(i)*dobra+i*giro*t));
      const luminosidade=(i===0?1.13:1)*(.82+.24*t);
      M.v(p,normal,2+t,.5+i*.5*perfil[j],tom.map(c=>c*luminosidade),
        3,flex+.065*t,fase,ao*(.78+.22*t));
    }
  }
  M.grade(q,4,2);
  M.orientar(q,4,2,.93);
}

// Báculo. O passo diminui a cada volta, sem sobrepor o miolo à haste.
function broto(M,az,H,r,fase){
  const fora=V(cos(az),0,sin(az)),P=[],raios=[];
  for(let i=0;i<=8;i++){
    const t=i/8;
    P.push(fora.clone().multiplyScalar(.013+.041*t*t*(3-2*t)).setY(H*t));
    raios.push(.0048-.0017*t);
  }
  for(let i=1;i<=38;i++){
    const a=(i-.5)*.25,passo=.25*r*Math.exp(-.16*a);
    P.push(P.at(-1).clone().addScaledVector(fora,sin(a)*passo).addScaledVector(V(0,1,0),cos(a)*passo));
    raios.push(.0031+.0009*sin(PI*i/38));
  }
  M.tubo(P,raios,5,{tipo:3,c:t=>mistura(verde,nova,Math.sqrt(t)),fase,f1:.24,ao0:.47,ao1:1});
}

export function samambaiaReal(M){
  const R=rng(26713);
  for(let i=0;i<eixos.length;i++){
    const eixo=eixos[i],pontos=[];
    for(let j=2;j<eixo.length;j+=3)pontos.push(V().fromArray(eixo,j).multiplyScalar(.01));
    const curva=new CatmullRomCurve3(pontos);
    const idade=i/(eixos.length-1),fase=R();
    const n=14+Math.floor(4*idade+2*R());
    const P=curva.getSpacedPoints(n);
    const flex=.28+.12*idade;
    M.tubo(P,P.map((_,j)=>.0034-.00265*j/n),3,{
      tipo:3,c:t=>mistura(base,verde,Math.min(1,t*2.2)),fase,
      f1:flex,ao0:.37,ao1:.92
    });
    const lateral=V(-P[n].z,0,P[n].x).normalize();
    const tom=idade<.32?mistura(nova,adulta,idade/.32):mistura(adulta,velha,((idade-.32)/.68)**3);
    const largura=.055+.018*R(),torcao=.24+.32*R();
    // A porção inicial é o pecíolo nu. As pinas alternam ligeiramente
    // entre as duas margens e se fecham em direção à ponta da fronde.
    for(let j=3;j<n;j++){
      const t=j/n,u=(j-2)/(n-2);
      const d=P[j+1].clone().sub(P[j-1]).normalize();
      const lat=lateral.clone().addScaledVector(d,-d.dot(lateral)).normalize()
        .applyAxisAngle(d,torcao*sin(4*t+fase*2*PI));
      const normal=V().crossVectors(lat,d).normalize();
      const envelope=sin(PI*u)**.47*(1.23-.43*u);
      const passo=P[j].distanceTo(P[j+1]);
      for(const sinal of [-1,1]){
        const desl=sinal===1?.18:0;
        const pe=P[j].clone().lerp(P[j+1],desl);
        const dir=lat.clone().multiplyScalar(sinal)
          .addScaledVector(d,.17+.52*u*u+.08*R())
          .addScaledVector(normal,.08+.21*R()).normalize();
        const L=largura*envelope*(.87+.22*R()),W=passo*(.65+.22*R())*(.7+.3*envelope);
        const valor=.88+.24*R();
        pina(M,pe,dir,normal,L,W,tom.map(c=>c*valor),flex*(j+desl)/n,fase,.68+.26*t,R);
      }
      if(j===n-1)pina(M,P[n],d,normal,.026,.012,tom,flex,fase,.97,R);
    }
  }
  broto(M,.54,.422,.029,.32);
  broto(M,3.31,.323,.021,.61);
}
