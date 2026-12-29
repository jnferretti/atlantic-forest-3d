// Malhas de inspeção. A silhueta é dada pelos vértices, sem recorte alfa.
import {Vector3,Color} from 'three';
const V=(...a)=>new Vector3(...a),up=V(0,1,0);
const {PI,sin,cos,floor}=Math;
const cor=x=>new Color(x).toArray();
const peciolo=cor(0x695429);

// A nervura percorre o eixo longitudinal. O vinco se abre na ponta,
// enquanto os dois lados giram em torno da tangente da nervura.
function folha(M,p,dir,L,W,f,ao,flex,forma=0){
  const q=M.p.length/3,lado=V().crossVectors(dir,up).normalize();
  const altura=V().crossVectors(lado,dir).normalize();
  const n=M.relevo?.praca?3:6,largura=forma===2?.41:.54;
  const curva=.18+.33*f,torcao=.48*sin(f*21),queda=forma===2?.55:curva;
  const tom=.68+.38*f,base=forma===2?[.18,.33,.05]:[.13,.29,.044];
  for(let j=0;j<=n;j++){
    const t=j/n,arco=sin(PI*t),w=W*.5*(.014+arco**largura*(forma===2?1.45-.9*t:1.12-.28*t));
    const centro=p.clone().addScaledVector(dir,L*t).addScaledVector(up,L*t*(.12-queda*t))
      .addScaledVector(lado,L*.06*arco*sin(f*19));
    for(let i=-1;i<=1;i++){
      const pos=centro.clone().addScaledVector(lado,w*i)
        .addScaledVector(altura,w*(Math.abs(i)*(.23+.17*f)+i*(torcao*(t-.32)+.08*sin(t*9+f*13))));
      const u=.5+.47*i*w/(W*.55);
      M.v(pos,altura,2+t,Math.max(.01,Math.min(.99,u)),base.map(x=>x*tom*(i===0?1.18:1)),3,flex+.09*t,f,ao*(.67+.33*t));
    }
  }
  M.grade(q,n,2);M.orientar(q,n,2,1);
}
function ramoGenerico(M,base,fim,escala,f,ao,tipo){
  const d=fim.clone().sub(base).normalize(),lat=V().crossVectors(d,up).normalize();
  const ponta=fim.clone().addScaledVector(d,escala*.19);
  const meio=base.clone().lerp(ponta,.58).addScaledVector(up,escala*.042);
  M.tubo([base,meio,ponta],[.005,.003,.001],3,{tipo:3,c:peciolo,fase:f,f0:.62,f1:.79,ao0:ao*.7,ao1:ao});
  const n=tipo===16?9:7;
  for(let k=0;k<n;k++){
    const v=(f*7+k*.618034)%1,t=.22+.78*floor(k/2)/floor(n/2);
    const p=t<.58?base.clone().lerp(meio,t/.58):meio.clone().lerp(ponta,(t-.58)/.42);
    const dir=d.clone().multiplyScalar(.51+.36*v).addScaledVector(lat,k===n-1?0:(k%2?1:-1)*(.7+.36*v))
      .addScaledVector(up,.07+.55*sin(f*32+k*1.74)).normalize();
    const L=escala*(.25+.14*v);
    folha(M,p,dir,L,L*(tipo===16?.37:tipo===18?.57:.49),v,ao,.62+.17*t);
  }
}
// Medidas em metros, independentes da escala dos cartões de copa.
// Comprimento mínimo e máximo, largura relativa, disposição e deslocamento do bojo.
import {regionais} from './regionais.js';
const perfis={
  ...Object.fromEntries(regionais.map(r=>[r.perfilMata,r.lamina])),
  0:[.164,.188,.50,'alterna',.10],
  16:[.032,.052,.39,'imparipinada',-.12],
  17:[.045,.064,.46,'oposta',-.18],
  18:[.083,.110,.57,'oposta',.42],
  25:[.106,.159,.42,'oposta',.22],
  27:[.080,.138,.39,'imparipinada',-.14],
  28:[.096,.132,.56,'alterna',-.30],
  29:[.050,.057,.44,'oposta',-.18],
  31:[.125,.196,.74,'alterna',-.19]
};

function laminaReal(M,p,dir,L,W,f,ao,flex,bojo,tipo){
  const q=M.p.length/3,lado=V().crossVectors(dir,up).normalize();
  if(!lado.lengthSq())lado.set(1,0,0);
  const normal=V().crossVectors(lado,dir).normalize();
  const dentes=tipo===28||tipo===38,metade=dentes||tipo===29?3:1;
  const linhas=dentes?4:tipo===29?3:6,colunas=2*metade;
  const tom=.68+.38*f;
  for(let j=0;j<=linhas;j++){
    const t=j/linhas,arco=sin(PI*t);
    const w=W*.5*(.012+arco**(tipo===27?.75:.54)*(1+bojo*(2*t-1)));
    const centro=p.clone().addScaledVector(dir,L*t)
      .addScaledVector(normal,L*arco*(.05+.035*f))
      .addScaledVector(lado,L*.035*arco*sin(f*19));
    for(let i=-metade;i<=metade;i++){
      // As cristas longitudinais nascem juntas na base estreita.
      const x=i/metade,nervura=dentes?i%2===0:Math.abs(i)<metade;
      const h=.18*Math.abs(x)+.15*x*(t-.5)*sin(f*21)+(nervura?.055*arco:0);
      const pos=centro.clone().addScaledVector(lado,w*x).addScaledVector(normal,w*h);
      const corFolha=[.13,.29,.044].map(c=>c*tom*(nervura?1.18:1));
      M.v(pos,normal,2+t,.5+.84*x*w/W,corFolha,3,flex+.09*t,f,ao*(.67+.33*t));
    }
  }
  M.grade(q,linhas,colunas);M.orientar(q,linhas,colunas,1);
  if(!dentes)return;
  // Um dente inclinado para o ápice por segmento, com a base na aresta da lâmina.
  for(let j=0;j<linhas;j++)for(const sinal of [-1,1]){
    const a=q+j*(colunas+1)+(sinal>0?colunas:0),b=a+colunas+1;
    const pos=V().fromArray(M.p,3*a).lerp(V().fromArray(M.p,3*b),.68)
      .addScaledVector(lado,sinal*W*.058);
    const t=(j+.68)/linhas,u=.32*M.u[2*a+1]+.68*M.u[2*b+1]+sinal*.048;
    const k=M.v(pos,normal,2+t,u,[.13,.29,.044].map(c=>c*tom),3,flex+.09*t,f,ao*(.67+.33*t));
    if(sinal>0)M.i.push(a,k,b);else M.i.push(a,b,k);
  }
}

// Galhos secundários usam uma lâmina dobrada de quatro faces. Reservar
// as grades de alta resolução para uma fração dos brotos mantém a copa cheia.
function dobrada(M,p,d,L,W,f,ao){
  const lado=V().crossVectors(d,up).normalize(),n=V().crossVectors(lado,d).normalize();
  const q=M.p.length/3;
  for(const [t,x] of [[0,0],[.29,-.87],[.29,.87],[.73,-.95],[.73,.95],[1,0]]){
    const pos=p.clone().addScaledVector(d,t*L).addScaledVector(lado,W*x*.5)
      .addScaledVector(n,W*(x?.16:0));
    const tom=(.79+.29*f)*(x?1:1.1);
    M.v(pos,n,2+t,.5+.42*x,[.13*tom,.29*tom,.044*tom],3,.72+.09*t,f,ao*(.67+.33*t));
  }
  M.i.push(q,q+2,q+1,q+1,q+2,q+3,q+2,q+4,q+3,q+3,q+4,q+5);
}
export function ramoCopa(M,base,fim,s,f,ao,tipo){
  if(![16,17,18,25,28,29].includes(tipo)||f>.78||M.relevo?.praca)
    return ramoReal(M,base,fim,s,f,ao,tipo);
  const d=fim.clone().sub(base).normalize();
  const lado=V().crossVectors(d,Math.abs(d.y)>.98?V(1,0,0):up).normalize();
  const contagem=tipo===28||tipo===29?3:4;
  for(let j=0;j<contagem;j++){
    const a=j?base.clone().lerp(fim,.42+.15*j):base;
    const b=j?a.clone().addScaledVector(d,.10)
      .addScaledVector(lado.clone().applyAxisAngle(d,j*2.4+f*6),.13+.09*f):fim;
    ramoReal(M,a,b,s,(f+j*.31)%1,ao,tipo,true);
  }
}
export function ramoReal(M,base,fim,escala,f,ao,tipo,compacto=false){
  if(!perfis[tipo]||M.relevo?.praca)return ramoGenerico(M,base,fim,escala,f,ao,tipo);
  const [min,max,largura,ordem,bojo]=perfis[tipo];
  const alterna=ordem==='alterna',composta=ordem==='imparipinada';
  const d=fim.clone().sub(base).normalize();
  if(!d.lengthSq())d.copy(up);
  const lat=V().crossVectors(d,up).normalize();
  if(!lat.lengthSq())lat.set(1,0,0);
  // A raque mais longa mantém a silhueta da aroeira na troca de LOD.
  const ponta=fim.clone().addScaledVector(d,escala*(tipo===16?.46:.19));
  const meio=base.clone().lerp(ponta,.58).addScaledVector(up,escala*.042);
  M.tubo([base,meio,ponta],[.005,.003,.001],3,{tipo:3,c:peciolo,fase:f,f0:.62,f1:.79,ao0:ao*.7,ao1:ao});
  // Compensar a malha mais detalhada de tanheiro e jacatirão no número de folhas.
  const n=tipo===16?9:compacto?(tipo===28?9:8):tipo===28?3:tipo===29?4:alterna||composta?7:6;
  for(let k=0;k<n;k++){
    const v=(f*7+k*.618034)%1,terminal=composta&&k===n-1;
    const t=.22+.78*(alterna?k/(n-1):floor(k/2)/floor((n-1)/2));
    const p=t<.58?base.clone().lerp(meio,t/.58):meio.clone().lerp(ponta,(t-.58)/.42);
    const eixo=lat.clone();
    if(!composta)eixo.applyAxisAngle(d,alterna?k*2.4:floor(k/2)*PI/2);
    const dir=terminal?d:d.clone().multiplyScalar(.48+.27*v)
      .addScaledVector(eixo,alterna||k%2?1:-1).normalize();
    const L=min+(max-min)*v;
    if(compacto)dobrada(M,p,dir,L,L*largura,v,ao);
    else laminaReal(M,p,dir,L,L*largura,v,ao,.62+.17*t,bojo,tipo);
  }
}

export function embaubaReal(M,p,d,n,s,f,luz){
  const lat=V().crossVectors(d,n).normalize(),passo=2*PI/9;
  const raio=Math.max(.22,Math.min(.25,s*.24));
  const corFolha=[.13,.29,.044].map(x=>x*(.8+.26*f));
  const centro=M.v(p,n,2,.5,corFolha,3,.78,f,luz*.67);
  const ponto=(a,r,h)=>p.clone().addScaledVector(d,r*cos(a)).addScaledVector(lat,r*sin(a)).addScaledVector(n,h);
  // Cada setor compartilha o disco basal. Duplicar apenas a costura UV
  // dos seios para mapear a foto de um lóbulo em cada direção.
  const seios=Array.from({length:9},(_,j)=>ponto((j-.5)*passo,.38*raio,.025*raio));
  for(let j=0;j<9;j++){
    const a=j*passo,L=raio*(.95+.05*sin(f*13+j*2.4)),q=M.p.length/3;
    const secoes=M.relevo?.praca?[[.38,0],[.95,.126]]:[[.38,0],[.63,.174],[.86,.167],[.966,.099]];
    for(const [t,w] of secoes){
      for(let i=-1;i<=1;i++){
        const pos=!w&&i?seios[(j+(i>0?1:0))%9]:
          ponto(a,L*t,raio*(.15*t-.23*t*t*t+.017*Math.abs(i)))
            .addScaledVector(lat,i*w*L*cos(a)).addScaledVector(d,-i*w*L*sin(a));
        M.v(pos,n,2+t,.5+i*(w||.13)*2.5,corFolha,3,.78+.09*t,f,luz*(.67+.33*t));
      }
    }
    M.i.push(centro,q+1,q,centro,q+2,q+1);
    M.grade(q,secoes.length-1,2);M.orientar(q,secoes.length-1,2,1);
    const b=q+3*(secoes.length-1),topo=M.v(ponto(a,L,-.08*raio),n,3,.5,corFolha,3,.87,f,luz);
    M.i.push(b,b+1,topo,b+1,b+2,topo);
  }
}
export function pinas(M,P,D,lat,W,fase,flex,ao){
  const n=P.length-1;
  const quantidade=M.relevo?.praca?80:128;
  for(let k=0;k<quantidade;k++){
    const f=(fase*17+.618034*k)%1,t=.075+.916*(k+.3*f)/quantidade;
    const j=floor(t*n),p=P[j].clone().lerp(P[j+1],t*n-j);
    const dir=lat.clone().multiplyScalar(k%2?1:-1).addScaledVector(D[j],.16+.36*t)
      .addScaledVector(up,.56*f-.12).normalize();
    const L=W*(1.19+.32*f)*Math.min(1,.33+4*t)*Math.sqrt(1-.91*t);
    folha(M,p,dir,L,.064+.026*f,f,ao,flex*t,2);
  }
}

// Duas rosetas, com bainhas encaixadas e lâminas côncavas.
// Nidularium tem um ninho central baixo. Vriesea tem espiga achatada.
export function roseta(M,p,az,escala,espiga,compacta=false){
  const inclinacao=compacta?.52:.13;
  const eixo=V(inclinacao*cos(az),1,inclinacao*sin(az)).normalize();
  const x=V().crossVectors(eixo,V(0,0,1)).normalize(),z=V().crossVectors(x,eixo);
  const macro=!compacta&&M.relevo?.individual;
  const n=macro?(espiga?23:28):compacta?18:11;
  function faixa(a,L,W,inicio,arco,f,corBase,bract=false,origem=p){
    const fora=x.clone().multiplyScalar(cos(a)).addScaledVector(z,sin(a));
    const lado=V().crossVectors(fora,eixo),q=M.p.length/3;
    const seg=macro?(bract?6:12):compacta?(bract?4:9):(bract?2:3),m=macro?6:compacta?4:2;
    const centro=origem.clone().addScaledVector(fora,.008*escala);
    const tom=cor(corBase);
    for(let j=0;j<=seg;j++){
      const t=j/seg,b=inicio+arco*(1-(1-t)**1.45);
      if(j){
        const ang=inicio+arco*(1-(1-t+.5/seg)**1.45);
        centro.addScaledVector(eixo,cos(ang)*L/seg).addScaledVector(fora,sin(ang)*L/seg);
      }
      const normal=eixo.clone().multiplyScalar(sin(b)).addScaledVector(fora,-cos(b));
      const w=W*(.02+.98*(1-t**(bract?2:espiga?5:3))**.72)*(.85+.17*sin(t*PI));
      const giro=.44*sin(f*36)*t+.08*sin(9*t+f*16);
      for(let k=0;k<=m;k++){
        const u=k/m,v=2*u-1;
        const pos=centro.clone().addScaledVector(lado,w*(v*cos(giro)+.16*sin(6*t)*f))
          .addScaledVector(normal,w*(v*v*(.78-.45*t)+v*sin(giro)+.036*sin(t*19+v*2)*t));
        const faixaLuz=compacta ? (.73+.33*f+.11*sin(19*t+f*11)+.24*(k===m/2)+.08*sin(31*t+8*u+f)) : 1;
        const pigmento=tom.map((c,i)=>c*faixaLuz*(.55+.57*t+.11*v*v)*(i===0&&t>.88?1.43:1));
        M.v(pos,normal,bract?-1-t:2+t,bract?v:2+u,pigmento,3,.09*t,f,.39+.61*Math.sqrt(t));
        if(!bract)(M.bromelias??=[]).push([M.p.length/3-1,t,u,espiga?1:0]);
      }
    }
    M.grade(q,seg,m);M.orientar(q,seg,m,1);
  }
  for(let i=0;i<n;i++){
    const t=i/(n-1),f=(.37+i*.618)%1,a=az+i*2.4+.11*sin(i*17);
    const L=escala*(espiga?.54:.47)*(1-.64*t*t)*(.9+.2*f);
    faixa(a,L,escala*(espiga?.034:.044)*(.8+.3*f),.12+.55*(1-t),
      (espiga?1.65:1.8)*(1-.84*t)+.27*sin(i*11),f,i<2?0x887134:i%3?0x509839:0x729b34);
  }
  if(espiga){
    const topo=p.clone().addScaledVector(eixo,.51*escala);
    M.tubo([p,topo],[.008*escala,.003*escala],7,{tipo:3,c:cor(0xc24116)});
    for(let i=0;i<15;i+=macro||compacta?1:3){
      const raiz=p.clone().addScaledVector(eixo,(.31+i*.014)*escala);
      faixa(az+i*PI,.091*escala*(1-i*.026),.019*escala,.26,.49,i/15,i%2?0xe92f0a:0xfa4912,true,raiz);
    }
  }else{
    const ninho=p.clone().addScaledVector(eixo,.159*escala);
    M.tubo([p,ninho],[.023*escala,.016*escala],6,{tipo:3,c:cor(0x7c411d)});
    for(let i=0;i<16;i+=macro?1:2)faixa(az+i*2.4,(.174-.006*i)*escala,.035*escala,.48,1.59-.081*i,i/16,i%2?0xc70831:0xfe2444,true,ninho);
    for(let i=0;i<(macro?9:3);i++){
      const a=i*2.4,raiz=ninho.clone().addScaledVector(x,.02*escala*cos(a)).addScaledVector(z,.02*escala*sin(a));
      const botao=raiz.clone().addScaledVector(eixo,(.071+.01*sin(a))*escala);
      M.tubo([raiz,botao,botao.clone().addScaledVector(eixo,.013*escala)],
        [.003*escala,.008*escala,.001*escala],5,{tipo:3,c:t=>cor(t?0xe5d5ff:0x7b4482)});
      if(macro)for(let j=0;j<3;j++){
        const ang=a+j*2*PI/3;
        const ponta=botao.clone().addScaledVector(x,.012*escala*cos(ang)).addScaledVector(z,.012*escala*sin(ang))
          .addScaledVector(eixo,.016*escala);
        M.tubo([botao,botao.clone().lerp(ponta,.57),ponta],[.003*escala,.006*escala,.0005*escala],5,
          {tipo:3,c:t=>cor(t?0xfff5e8:0x9974ce)});
      }
    }
  }
}

// Ramos periféricos de inspeção. Cada lâmina nasce num nó do eixo curvo.
// A inclinação varia por broto, com o ápice cedendo sob o próprio peso.
export function brotacaoRegional(M,base,fim,s,f,ao,tipo){
  const [min,max,largura,ordem,bojo]=perfis[tipo];
  const eixo=fim.clone().sub(base).normalize();
  const radial=V().crossVectors(eixo,Math.abs(eixo.y)>.96?V(1,0,0):up).normalize();
  const oposta=ordem==='oposta';
  const fase=f*2*PI;
  for(let j=0;j<7;j++){
    const v=(f+j*.618034)%1;
    const p=base.clone().lerp(fim,.15+.85*j/6);
    const fora=radial.clone().applyAxisAngle(eixo,fase+j*2.4);
    const d=eixo.clone().multiplyScalar(.25+.65*v).addScaledVector(fora,j===6?.24:1)
      .addScaledVector(up,.6*v-.15).normalize();
    const tamanho=s*(.48+.32*v),q=p.clone().addScaledVector(d,tamanho*.52)
      .addScaledVector(up,tamanho*.085);
    const ponta=p.clone().addScaledVector(d,tamanho).addScaledVector(up,tamanho*(v-.5)*.19);
    M.tubo([p,q,ponta],[.006,.003,.0009],2,{tipo:3,c:peciolo,fase:v,f0:.63,f1:.8,ao0:ao*.63,ao1:ao});
    const lado=V().crossVectors(d,up).normalize();
    for(let k=0;k<10;k++){
      const r=(v*17+k*.381966)%1;
      const t=.14+.86*(oposta?floor(k/2)/4:k/9);
      const no=t<.5?p.clone().lerp(q,2*t):q.clone().lerp(ponta,2*t-1);
      const az=oposta?floor(k/2)*PI/2+k%2*PI:k*2.4;
      const dir=lado.clone().applyAxisAngle(d,az+.36*sin(fase+j))
        .addScaledVector(d,.38+.57*r).addScaledVector(up,.19-.36*r).normalize();
      // Simplificação óptica desliga o tamanho das folhas de fundo do
      // tamanho da folha de inspeção que acompanha a ponta do ramo.
      const L=(min+(max-min)*r);
      if(j===6 && k>=8){
        laminaReal(M,no,dir,L,L*largura,r,ao,.81,bojo,tipo);
        continue;
      }
      const len=Math.max(L,s*(.16+.11*r)),w=len*largura;
      const lateral=V().crossVectors(dir,up).normalize().applyAxisAngle(dir,.94*(v-.5));
      const normal=V().crossVectors(lateral,dir).normalize();
      const inicio=M.p.length/3;
      const luz=(.43+.57*ao)*(.76+.29*r+.16*t);
      for(const [u,x] of [[0,0],[.31,-1],[.31,1],[.69,-1],[.69,1],[1,0]]){
        const larguraLocal=w*.57*(1+bojo*(2*u-1));
        const pos=no.clone().addScaledVector(dir,u*len).addScaledVector(lateral,x*larguraLocal)
          .addScaledVector(up,len*u*(.22-(.24+.24*v)*u))
          .addScaledVector(normal,w*x*(u-.5)*sin(fase+k)*.42);
        const n=normal.clone().addScaledVector(dir,(u-.4)*.89).addScaledVector(lateral,x*.38).normalize();
        M.v(pos,n,2+u,.5+.495*x,[.16,.32,.065],3,.76+.14*u,v,luz*(.74+.26*u));
      }
      const a=inicio;
      M.i.push(a,a+2,a+1,a+1,a+2,a+3,a+2,a+4,a+3,a+3,a+4,a+5);
    }
  }
}
