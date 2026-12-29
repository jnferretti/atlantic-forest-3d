// folhosa já construiu o ramo lenhoso até fim. A folha nasce nessa ponta.
import {Vector3} from 'three';

const cima=new Vector3(0,1,0),frente=new Vector3(0,0,1);
const eixo=[.19,.26,.043],ala=[.12,.26,.036],glandula=[.43,.33,.058];

// Fita de duas faces. A raque e os nectários não usam a textura de lâmina.
function faixa(M,p,q,lado,n,a,b,cor,fase,ao){
  const inicio=M.p.length/3;
  for(const sinal of [-1,1])M.v(p.clone().addScaledVector(lado,sinal*a),n,0,0,cor,3,.9,fase,ao);
  for(const sinal of [-1,1])M.v(q.clone().addScaledVector(lado,sinal*b),n,0,1,cor,3,.9,fase,ao);
  M.grade(inicio,1,1);
}

function lamina(M,p,d,n,L,W,fase,ao,tom,vinco){
  const lado=d.clone().cross(n).normalize(),normal=lado.clone().cross(d);
  const cor=[.12*tom,.29*tom,.042*tom],q=M.p.length/3;
  function ponto(t,x){
    const pos=p.clone().addScaledVector(d,L*t).addScaledVector(lado,W*x)
      .addScaledVector(normal,W*(.3*t*(1-t)+.18*Math.abs(x)));
    M.v(pos,normal,2+t,.5+.94*x,cor,3,.9+.06*t,fase,ao*(.82+.18*t));
  }
  ponto(0,0);
  if(vinco){
    for(const x of [-.44,0,.44])ponto(.32,x);
    for(const x of [-.5,0,.5])ponto(.64,x);
    ponto(1,0);
    M.i.push(q,q+2,q+1,q,q+3,q+2);
    M.grade(q+1,1,2);
    M.i.push(q+4,q+5,q+7,q+5,q+6,q+7);
    M.orientar(q+1,1,2,1);
  }else{
    ponto(.49,-.5);ponto(.49,.5);ponto(1,0);
    M.i.push(q,q+2,q+1,q+1,q+2,q+3);
  }
}

function pina(M,p,d,n,L,fase,ao,tom){
  const lado=d.clone().cross(n).normalize();
  faixa(M,p,p.clone().addScaledVector(d,L),lado,n,.0016,.0006,eixo,fase,ao);
  // Nove pares opostos por pina. Dimensões aproximadas dos foliólulos.
  for(let j=0;j<9;j++){
    const t=.12+.11*j,raiz=p.clone().addScaledVector(d,L*t);
    for(const sinal of [-1,1]){
      const dir=lado.clone().multiplyScalar(sinal).addScaledVector(d,.26+.24*t).normalize();
      lamina(M,raiz,dir,n,.039-.012*t*t,.017,fase,ao,tom*(.9+.16*t),false);
    }
  }
}

export function ramoComposto(M,base,fim,s,fase,ao,i){
  const individual=M.relevo?.individual,inga=i===26;
  const d=fim.clone().sub(base).normalize();
  if(!d.lengthSq())d.copy(frente);
  const lado=d.clone().cross(Math.abs(d.y)>.98?frente:cima).normalize()
    .applyAxisAngle(d,(fase-.5)*1.25);
  const n=lado.clone().cross(d);
  const pares=inga?4+Math.min(2,Math.floor(fase*3)):6;
  const porte=Math.max(0,Math.min(1,(s/(inga?1.04:1.42)-.75)*2));
  const comprimento=inga?.31+.07*porte:.77+.18*porte;
  let anterior=fim;
  for(let k=0;k<pares;k++){
    const t=k/(pares-1),u=.19+.81*t;
    const p=fim.clone().addScaledVector(d,comprimento*u)
      .addScaledVector(n,comprimento*u*(.17-.23*u));
    // No ingá, a ala se alarga até o nó e sustenta o nectário entre os folíolos.
    faixa(M,anterior,p,lado,n,inga&&k?.005:.002,inga?.011:.002-.001*t,inga?ala:eixo,fase,ao);
    anterior=p;
    if(inga&&individual){
      const centro=p,q=M.p.length/3;
      M.v(centro,n,0,0,glandula,3,.9,fase,ao*.55);
      for(const v of [lado,d,lado,d]){
        const j=M.p.length/3-q;
        M.v(centro.clone().addScaledVector(v,j<=2?.004:-.004).addScaledVector(n,.0015),
          n,0,0,glandula,3,.9,fase,ao);
        M.i.push(q,q+j,q+1+j%4);
      }
    }
    for(const sinal of [-1,1]){
      const dir=lado.clone().multiplyScalar(sinal).addScaledVector(d,.26+.51*t)
        .addScaledVector(n,.14-.33*t+.09*Math.sin(17*fase+k+sinal)).normalize();
      const tom=.74+.21*porte+.12*t+.05*sinal;
      if(inga){
        lamina(M,p,dir,n,.109+.021*t+.009*porte,.032+.007*t+.003*porte,fase,ao,tom,individual);
      }else{
        const L=(.215+.045*porte)*(1-.28*t*t);
        // No LOD0 comum, uma silhueta por pina substitui os 18 foliólulos.
        if(individual)pina(M,p,dir,n,L,fase,ao,tom);
        else lamina(M,p,dir,n,L,.071,fase,ao,tom,false);
      }
    }
  }
}
