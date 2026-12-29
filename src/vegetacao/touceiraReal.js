// Touceira genérica. Dimensões em metros, sem atlas ou recorte alfa.
import {Color,Vector3} from 'three';
import {rng} from './folhas.js';

const {sin,cos,PI}=Math;
const V=(...args)=>new Vector3(...args),cor=hex=>new Color(hex).toArray();
const palha=cor(0x977140),bainha=cor(0x878043),colmo=cor(0x889841);
const verdes=[0x638838,0x799436,0x588037,0x70983f].map(cor);
const glumas=[0xc2a968,0xb6a34d,0xdac086].map(cor);

function lamina(M,p,az,L,w,idade,fase,tom,R){
  const n=7,q=M.p.length/3,centro=p.clone();
  const arco=.33+.99*idade+.46*R(),inicial=.04+.33*idade;
  const torcao=(R()-.5)*1.94,curva=(R()-.5)*.64;
  const dobra=.24+.19*R(),seca=idade>.9&&R()<.38;
  const corBase=seca?palha:tom;
  for(let j=0;j<=n;j++){
    // Integração por trechos de comprimento fixo. A lâmina externa,
    // mais velha, abre antes e desce na extremidade livre.
    const t=j/n,a=az+curva*t*t,inc=inicial+arco*t**1.45;
    const tangent=V(cos(a)*sin(inc),cos(inc),sin(a)*sin(inc));
    const lado=V(-sin(a),0,cos(a)).applyAxisAngle(tangent,torcao*t*t);
    const normal=V().crossVectors(lado,tangent);
    const raio=w*.5*(.76+.24*sin(PI*t))*(1-.975*t**2.45);
    const ponta=seca?.23*t:Math.max(0,t-.79)*idade*2;
    for(let i=-1;i<=1;i++){
      const pos=centro.clone().addScaledVector(lado,i*raio)
        .addScaledVector(normal,Math.abs(i)*raio*dobra*(1-.62*t));
      const luz=(.65+.55*t)*(i===0?1.14:1);
      const c=corBase.map((x,k)=>luz*(x+(palha[k]-x)*ponta));
      M.v(pos,normal,2+t,2.5+.49*i,c,3,.39*t**1.45,fase,.39+.6*t);
    }
    centro.addScaledVector(tangent,L/n);
  }
  M.grade(q,n,2);
  M.orientar(q,n,2,1);
}

function espiga(M,pe,az,fase,R){
  const h=.69+.13*R(),d=V(cos(az),0,sin(az));
  const curva=t=>pe.clone().addScaledVector(d,.14*t*t).addScaledVector(V(0,1,0),h*t);
  const pontos=Array.from({length:9},(_,j)=>curva(j/8));
  M.tubo(pontos,pontos.map((_,j)=>.0034-.00032*j),3,
    {tipo:4,c:colmo,f0:0,f1:.31,fase,ao0:.37,ao1:.99});
  // Espiguetas alternadas, fusiformes, com a fase da haste de sustentação.
  for(let i=0;i<10;i++){
    const t=.78+.022*i,a=az+i*2.4,s=curva(t);
    const eixo=V(.32*cos(a),1,.32*sin(a)).normalize(),L=.026+.017*R();
    const meio=s.clone().addScaledVector(eixo,L*.38),ponta=s.clone().addScaledVector(eixo,L);
    M.tubo([s,meio,ponta],[.0009,.0036,.00028],3,
      {tipo:4,c:glumas[i%3],f0:.31*t,f1:.31*(t+L/h),fase,ao0:.67,ao1:1});
  }
}

export function touceiraReal(M){
  const R=rng(9109);
  for(let i=0;i<15;i++){
    const a=i*2.39996+.24*R(),r=.148*Math.sqrt(i/15);
    const pe=V(r*cos(a),-.024,r*sin(a)),h=.072+.051*R();
    const meio=pe.clone().add(V(.009*cos(a),h*.54,.009*sin(a)));
    const topo=pe.clone().add(V(.029*cos(a),h,.029*sin(a)));
    const fase=R();
    M.tubo([pe,meio,topo],[.012,.009,.005],4,
      {tipo:4,c:bainha,fase,ao0:.27,ao1:.56});
    // Folhas alternas da mesma bainha, em dois planos ligeiramente torcidos.
    for(let j=0;j<4;j++){
      const idade=1-j/3,az=a+j*PI+(R()-.5)*.65;
      const base=meio.clone().lerp(topo,j/3);
      const L=(.51+.215*R())*(1-.17*idade);
      lamina(M,base,az,L,.014+.011*R(),idade,fase,verdes[(i+j)%4],R);
    }
    if(i===1||i===6||i===11)espiga(M,pe,a,fase,R);
  }
  return M;
}
