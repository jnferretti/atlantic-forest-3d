// Touceira ornamental do tipo 11. Medidas em metros e cores em RGB linear.
// A fase do talo acompanha as inserções inclusive nos botões e estames.
import {Vector3,Color} from 'three';
import {rng} from './folhas.js';

const V=(x,y,z)=>new Vector3(x,y,z);
const {sin,cos,PI}=Math;
const radial=a=>V(cos(a),0,sin(a));
const tom=h=>new Color(h).toArray();
const mistura=(a,b,t)=>a.map((c,i)=>c+(b[i]-c)*t);
const talo=tom(0x658139),base=tom(0x783f39),filete=tom(0xffdf97),polen=tom(0xf8a72b);
const rubi=tom(0xa31e4a),rosa=tom(0xeb5681),claro=tom(0xffb4bc);

function folha(M,p,a,L,fase,flex,idade){
  const q=M.p.length/3,d=radial(a),lado=radial(a+PI/2),cima=V(0,1,0);
  const verde=mistura(tom(0x305825),tom(0x82a339),idade*.74+.19*fase);
  const W=L*(.21+.055*fase);
  const linhas=M.relevo?.leve?2:5,colunas=M.relevo?.leve?2:4;
  for(let j=0;j<=linhas;j++){
    const t=j/linhas,meia=W*(.025+sin(PI*t)**.78*(1.16-.4*t));
    const eixo=p.clone().addScaledVector(d,L*t);
    eixo.y+=L*t*(.64+.27*idade-(.93-.44*idade)*t);
    for(let i=-2;i<=2;i+=4/colunas){
      const s=i*.5,r=eixo.clone().addScaledVector(lado,meia*s);
      r.y+=meia*(.23*s*s+.36*(fase-.5)*s*t);
      const c=mistura(verde,tom(0xafbd58),i===0?.21:.055*t);
      M.v(r,cima,2+t,.5+.5*s,c,3,flex+.086*t*t,fase,.44+.29*idade+.21*t);
    }
  }
  M.grade(q,linhas,colunas);
  M.orientar(q,linhas,colunas,.88);
}

function flor(M,p,a,L,fase){
  const eixo=radial(a).multiplyScalar(.32+.48*fase);
  eixo.y=1;eixo.normalize();
  const x=radial(a+PI/2),z=V().crossVectors(x,eixo);
  const direcao=b=>x.clone().multiplyScalar(cos(b)).addScaledVector(z,sin(b));
  for(let k=0;k<5;k++){
    const b=k*2*PI/5+fase*3,d=direcao(b),lado=direcao(b+PI/2);
    const q=M.p.length/3,raio=L*(1+.07*cos(k*3+fase)),cor=mistura(rosa,claro,.12+.28*fase);
    const passo=M.relevo?.leve?4:1;
    for(let j=0;j<=8;j+=passo){
      const t=j/8,largura=raio*(.045+.46*sin(2.68*t)**1.34);
      for(let i=-4;i<=4;i+=passo){
        const s=i*.25;
        // A margem ondula e enrola. Um lado da pétala passa sob a vizinha.
        const h=.37*t-.26*t*t+.12*s*s*t+.065*s*t+.075*t*t*sin(4*s+b)+.026*t*sin(9*s+b);
        const r=p.clone().addScaledVector(d,raio*t*(1-.135*s*s-.045*t*cos(5*s+b)))
          .addScaledVector(lado,s*largura).addScaledVector(eixo,raio*h);
        const c=mistura(rubi,cor,Math.min(1,t*1.7));
        M.v(r,eixo,2+t,4.5+.5*s,mistura(c,claro,.23*t*s*s),3,.12+.025*t,fase,.57+.41*t);
      }
    }
    M.grade(q,8/passo,8/passo);M.orientar(q,8/passo,8/passo,.93);
    if(M.relevo?.leve)continue;
    const ponta=p.clone().addScaledVector(eixo,L*(.31+.044*sin(b))).addScaledVector(d,L*.157);
    const meio=ponta.clone().addScaledVector(eixo,L*.056);
    M.tubo([p,ponta,meio,meio.clone().addScaledVector(eixo,.0016)],
      [.00075,.0006,.00175,.0002],3,{tipo:3,c:t=>t<.6?filete:polen,f0:.12,f1:.12,fase,ao0:.66});
  }
  if(!M.relevo?.leve)M.tubo([p.clone().addScaledVector(eixo,-.007),p,p.clone().addScaledVector(eixo,L*.19)],
    [.002,.006,.001],5,{tipo:3,c:t=>t<.5?talo:polen,f0:.12,f1:.12,fase,ao0:.55});
}

export function florRosaReal(M){
  const R=rng(111);
  for(let i=0;i<9;i++){
    M.galho();
    const a=i*2.4+.16*R(),d=radial(a),fase=R(),h=.29+.16*R()+(i===0?.06:0);
    const raio=i===0?.042:.15+.133*R(),P=[];
    for(let j=0;j<=4;j++){
      const t=j/4,p=d.clone().multiplyScalar(.019+raio*t*(1.33-.33*t));
      p.y=t*h-.008;p.addScaledVector(radial(a+PI/2),sin(t*PI)*.036*(fase-.5));
      P.push(p);
      if(j>0&&j<4)for(const sinal of [-1,1]){
        const b=a+sinal*1.47+j*1.29;
        folha(M,p,b,(.14+.063*R())*(1-.12*t),fase,.12*t,t);
      }
    }
    M.tubo(P,[.0058,.005,.004,.003,.002],4,
      {tipo:3,c:t=>mistura(base,talo,t),f1:.12,fase,ao0:.29,ao1:.83});
    flor(M,P[4],a,.038+.019*R(),fase);
    if(!M.relevo?.leve&&i%3!==1){
      const b=radial(a+.94);b.y=1.35;b.normalize();
      const p=P[3].clone().addScaledVector(b,.082);
      M.tubo([P[3],p,p.clone().addScaledVector(b,.009),p.clone().addScaledVector(b,.021),
        p.clone().addScaledVector(b,.026)],[.002,.003,.009,.006,.0004],5,
        {tipo:3,c:t=>t<.5?talo:mistura(rubi,rosa,t),f0:.09,f1:.12,fase,ao0:.61,ao1:.95});
    }
  }
  return M;
}
