import {prepararGalhos} from './galhos.js';
import {ramoReal,pinas,roseta} from './laminas.js';
// Modelos procedurais. Cada espécie devolve a malha de perto (det 0) ou a reduzida (det 1), com a mesma semente e silhueta.
// atributo aV: x = material (0 folha do atlas, 1 casca, 2 tronco de palmeira, 3 cor lisa ou bráctea, 4 bainha ou pecíolo), y = flexão ao vento, z = fase, w = oclusão
import * as THREE from 'three';
import epifitas from './epifitas.json' with {type:'json'};
import pitanga from './pitanga.json' with {type:'json'};
import araca from './araca.json' with {type:'json'};
import jucara from './jucara.json' with {type:'json'};
import samambaia from './samambaia.json' with {type:'json'};
import aroeira from './aroeira.json' with {type:'json'};
import {rng,uvA} from './textura.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),CIMA=V(0,1,0),{sin,cos,PI,min,max,sqrt,hypot}=Math,TAU=PI*2;
const lerp=(a,b,t)=>a+(b-a)*t,prende=(x,a=0,b=1)=>x<a?a:x>b?b:x,cor=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b];},mult=(c,f)=>c.map(x=>x*f);
class Malha{
  constructor(relevo=false){this.relevo=relevo;this.p=[];this.n=[];this.u=[];this.c=[];this.a=[];this.i=[];}
  galho(){(this.inicios??=[]).push(this.p.length/3);}
  v(p,n,u,v,c,tipo,flex,fase,ao){const l=hypot(n.x,n.y,n.z)||1;this.p.push(p.x,p.y,p.z);this.n.push(n.x/l*127,n.y/l*127,n.z/l*127);this.u.push(u,v);this.c.push(min(255,sqrt(c[0])*180),min(255,sqrt(c[1])*180),min(255,sqrt(c[2])*180));this.a.push(tipo*60,prende(flex)*255,fase*255,prende(ao)*255);return this.p.length/3-1;}
  grade(q,n,m){for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=q+j*(m+1)+i,b=a+m+1;this.i.push(a,a+1,b,a+1,b+1,b);}}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(this.n),3,true));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('cor',new THREE.BufferAttribute(new Uint8Array(this.c),3,true));g.setAttribute('aV',new THREE.BufferAttribute(new Uint8Array(this.a),4,true));g.setIndex(this.p.length/3>65535?new THREE.Uint32BufferAttribute(this.i,1):new THREE.Uint16BufferAttribute(this.i,1));return g;}
  tubo(P,R,L,{tipo=1,c=[1,1,1],f0=0,f1=0,fase=0,ao0=1,ao1=1}={}){const n=P.length-1,q=this.p.length/3;let y=0;const t=V(),e=V(),b=V(),o=V(),r=V();
    // Fechar a volta em repetições inteiras de 90 cm. Nos ramos
    // finos, recortar uma faixa espelhada preserva a escala do grão.
    const volta=TAU*R[0],lenho=tipo===1||tipo===2;
    const repeticoes=max(1,Math.round(volta/.9));
    for(let j=0;j<=n;j++){t.subVectors(P[min(n,j+1)],P[max(0,j-1)]).normalize();if(!j)e.set(1,0,0).addScaledVector(t,-t.x).normalize();else{e.addScaledVector(t,-e.dot(t)).normalize();y+=P[j].distanceTo(P[j-1]);}b.crossVectors(t,e);const s=j/n;
      // Com dois lados basta uma fita: o material já é DoubleSide.
      for(let i=0;i<=(L===2?1:L);i++){const a=i/L*TAU;o.copy(e).multiplyScalar(cos(a)).addScaledVector(b,sin(a));const raio=this.regional&&lenho&&L>=5
          ? R[j]*(1+(.045+.075*(1-s)**4)*sin(5*a+2*s+fase)+.036*sin(3*a-5*s))
          : R[j];
        r.copy(P[j]).addScaledVector(o,raio);const u=lenho?(volta<.54?(.5-Math.abs(i/L-.5))*volta:i/L*.9*repeticoes):i/L*volta;this.v(r,o,u,y,typeof c==='function'?c(s):c,tipo,lerp(f0,f1,s),fase,lerp(ao0,ao1,s));}}
    this.grade(q,n,L===2?1:L);}
  // Tangentes da própria superfície. Na copa, conservar parte da normal
  // da massa de folhas para não iluminar cada ramalhete isoladamente.
  orientar(q,linhas,colunas,peso){
    const a=V(),b=V(),normal=V(),base=V(),passo=colunas+1;
    for(let j=0;j<=linhas;j++)for(let i=0;i<=colunas;i++){
      const k=(q+j*passo+i)*3;
      a.fromArray(this.p,k+(i<colunas?3:0)).sub(b.fromArray(this.p,k-(i?3:0)));
      b.fromArray(this.p,k+(j<linhas?3*passo:0)).sub(normal.fromArray(this.p,k-(j?3*passo:0)));
      normal.crossVectors(a,b);
      if(normal.lengthSq()<1e-15)continue;
      base.fromArray(this.n,k).normalize();
      if(normal.dot(base)<0)normal.negate();
      base.lerp(normal.normalize(),peso).normalize().multiplyScalar(127).toArray(this.n,k);
    }
  }
  // Lâmina isolada. A célula 12 contém quatro folhas inteiras. O eixo
  // central se curva com o peso e as bordas giram em torno dele.
  lamina(p,az,el,L,W,fase,flex){
    const q=this.p.length/3,d=V(cos(az)*cos(el),sin(el),sin(az)*cos(el));
    const lat=V(-sin(az),0,cos(az)),n=V().crossVectors(lat,d);
    const dobra=.11+.13*fase,queda=.19+.26*(1-fase),torce=.39*sin(fase*TAU);
    const faixa=Math.floor(fase*4)*.25;
    for(let j=0;j<=2;j++){
      const t=j*.5,centro=p.clone().addScaledVector(d,L*t);
      centro.y-=queda*L*t*t;
      for(let i=-1;i<=1;i++){
        const ponto=centro.clone().addScaledVector(lat,i*W*.5)
          .addScaledVector(n,W*(Math.abs(i)*dobra*(1-.53*t)+i*torce*t*.5));
        const [u,v]=uvA(12,faixa+.125+i*.115,t);
        this.v(ponto,n,u,v,[.94+.23*t,1.06+.21*t,.85+.12*t],0,flex+.16*t,fase,.56+.38*t);
      }
    }
    this.orientar(q,2,2,1);
    this.grade(q,2,2);
  }
  // Brotação na extremidade do ramo. Folhas em planos distintos, presas
  // ao mesmo eixo que sustenta a folhagem interna.
  broto(p,d,s,fase){
    const az=Math.atan2(d.z,d.x),el=Math.asin(prende(d.y,-1,1));
    const fim=p.clone().addScaledVector(d,s*.37);
    this.tubo([p,fim],[.004,.0018],3,{tipo:3,c:cor(0x796137),f0:.74,f1:.83,fase});
    for(let j=0;j<5;j++){
      const t=j/4,f=(fase+j*.38197)%1;
      const a=az+(j===4?0:(j%2?1:-1)*(.75+.61*f));
      this.lamina(p.clone().lerp(fim,t),a,el*.48+.54*f-.09,
        s*(.22+.09*f),s*(.106+.041*f),f,.72);
    }
  }
  // cartão: p = pé (ou centro), d = direção do comprimento, nr = normal do plano, nl = normal de iluminação
  cartao(p,d,nr,w,h,cel,{c=[1,1,1],flex=.6,fase=0,ao=1,nl=nr,centro=false,dobra=0,seg=1,espelha=false}={}){const s=V().crossVectors(d,nr).normalize(),q=this.p.length/3,r=V(),m=dobra?2:1,N=V();
    if(this.relevo){
      const ramagem=flex>.55&&dobra>0&&seg===1;
      if(ramagem&&fase>.72)seg=2;
      const giro=(ramagem?.33:.084)*sin(fase*TAU),vinco=dobra*(.66+.75*fase);
      for(let j=0;j<=seg;j++)for(let i=0;i<=m;i++){
        const u=i/m,v=j/seg,t=centro?v-.5:v;
        const z=w*(abs2(u)*vinco*(1.18-.44*v)+(u-.5)*giro*t+(ramagem?.115*sin(PI*v):0));
        r.copy(p).addScaledVector(s,(u-.5)*w).addScaledVector(d,t*h).addScaledVector(nr,z);
        r.y-=t*t*h*(.05+.08*fase);
        const U=uvA(cel,espelha?1-u:u,v);
        this.v(r,nl,U[0],U[1],c,0,flex*(centro?1:.6+.4*v),fase,ao);
      }
      this.orientar(q,seg,m,ramagem?.65:flex>.55?.32:.78);
      this.grade(q,seg,m);
      return;
    }
    for(let j=0;j<=seg;j++)for(let i=0;i<=m;i++){const u=i/m,v=j/seg,X=(u-.5)*w,Y=(centro?v-.5:v)*h,o=abs2(u)*dobra*w+(centro?0:-v*v*dobra*h*.7);r.copy(p).addScaledVector(s,X).addScaledVector(d,Y).addScaledVector(nr,o);N.copy(nl).addScaledVector(s,(u-.5)*.5);const U=uvA(cel,espelha?1-u:u,v);this.v(r,N,U[0],U[1],c,0,flex*(centro?1:.6+.4*v),fase,ao);}
    this.grade(q,seg,m);}
  // lâmina/folha em fita que se curva com o peso; cel null = cor lisa afinando na ponta
  fita(p,d,L,W,{queda=1,seg=3,cel=null,ut=[0,1],c0=[1,1,1],c1=c0,flex=.5,fase=0,ao0=.5,ao1=1,vinco=0,nCima=.6,perfil=null,eixo=CIMA}={}){const q=this.p.length/3,pt=p.clone(),dir=d.clone().normalize(),lat=V().crossVectors(dir,eixo);if(lat.lengthSq()<1e-4)lat.set(cos(fase*TAU),0,sin(fase*TAU));lat.normalize();const n=V(),r=V(),m=vinco?2:1,N=V();
    const curva=this.relevo&&seg>1,torcao=curva?.47*sin(fase*TAU):0;
    for(let j=0;j<=seg;j++){
      const v=j/seg;
      if(eixo!==CIMA)lat.crossVectors(dir,eixo).normalize();
      n.crossVectors(lat,dir);
      const w=W*(cel!=null?1:perfil?perfil(v):v<.99?1-.55*v*v:.06);
      N.copy(n).multiplyScalar(n.y<0?-1:1).multiplyScalar(1-nCima).addScaledVector(CIMA,nCima);
      // Girar a seção em torno da nervura. Uma folha quase vertical
      // também torce. A dobra abre na ponta e ganha força no meio.
      const a=torcao*v*(.65+.35*v),ca=cos(a),sa=sin(a);
      const dobra=curva?vinco*(1+.36*sin(v*PI)-.67*v*v):vinco;
      for(let i=0;i<=m;i++){
        const u=i/m,x=(u-.5)*w,z=abs2(u)*dobra*w;
        r.copy(pt).addScaledVector(lat,ca*x-sa*z).addScaledVector(n,sa*x+ca*z);
        if(curva)r.y-=L*v*v*(.046+.052*fase);
        const U=cel!=null?uvA(cel,lerp(ut[0],ut[1],u),v):[0,0];
        const NN=N.clone().addScaledVector(lat,(u-.5)*.7);
        this.v(r,NN,U[0],U[1],[0,1,2].map(k=>lerp(c0[k],c1[k],v)),cel!=null?0:3,flex*v,fase,lerp(ao0,ao1,v));
      }
      pt.addScaledVector(dir,L/seg);dir.y-=queda/seg*(.4+v*1.2);dir.normalize();
    }
    if(curva)this.orientar(q,seg,m,.83);
    this.grade(q,seg,m);return pt;}
  fronde(p,az,elev,L,op={}){
    const {n=8,queda=1.6}=op,P=[p.clone()],D=[],h=V(cos(az),0,sin(az));
    let e=elev;
    for(let i=0;i<=n;i++){
      const d=h.clone().multiplyScalar(cos(e)).addScaledVector(CIMA,sin(e));
      D.push(d);if(i===n)break;
      P.push(P[i].clone().addScaledVector(d,L/n));
      e=max(-1.5,e-queda/n*(.45+1.1*i/n));
    }
    return this.frondeCurva(P,op,D,V(-sin(az),0,cos(az)));
  }
  frondeCurva(P,{W=.6,angs=[.5,-.2],pend=.5,c=[1,1,1],ao=1,fase=0,flex=.6,raq=cor(0x7d8a45),rr=.022,cel=8,seg2=2,torce=0,foliolos=pinas},D,lat){
    const n=P.length-1;
    if(!lat){const delta=P[n].clone().sub(P[0]);lat=V(-delta.z,0,delta.x).normalize();}
    D??=P.map((p,i)=>P[min(i+1,n)].clone().sub(P[max(0,i-1)]).normalize());
    if(rr)this.tubo(P,P.map((_,i)=>rr*(1-.85*i/n)),3,{tipo:3,c:raq,f0:0,f1:flex,fase,ao0:ao*.6,ao1:ao});
    if(this.relevo?.individual){foliolos(this,P,D,lat,W,fase,flex,ao);return P[n];}
    const nr=V(),s=V(),r=V(),N=V();
    for(const sd of[-1,1])for(const an of angs){const q=this.p.length/3;for(let i=0;i<=n;i++){const u=i/n;nr.crossVectors(lat,D[i]);if(nr.y<0&&D[i].y>-.99)nr.negate();const A=an+torce*sin(i*2.1+fase*30);s.copy(lat).multiplyScalar(sd*cos(A)).addScaledVector(nr,sin(A));const w=W*min(1,.3+u*4.5)*Math.pow(max(0,1-u*.93),.5);
          for(let j=0;j<=seg2;j++){const v=j/seg2;r.copy(P[i]).addScaledVector(s,w*v*(1-.12*pend*v)).addScaledVector(CIMA,-pend*w*v*v*.8);N.copy(nr).multiplyScalar(.75).addScaledVector(s,.5*v).addScaledVector(CIMA,.35);const U=uvA(cel,u,v*.985+.01,2);this.v(r,N,U[0],U[1],c,0,flex*(u*.8+.2*v),fase,ao*lerp(.62,1,v)*lerp(.75,1,min(1,u*3)));}}
      if(this.relevo){
        const curva=.08+.13*(.5+.5*sin(fase*TAU+sd));
        for(let i=0;i<=n;i++)for(let j=1;j<=seg2;j++){
          const k=3*(q+i*(seg2+1)+j),v=j/seg2;
          this.p[k+1]-=curva*W*v*v*sin(PI*i/n)*(.74+.26*sin(i*1.8+fase*TAU));
        }
        this.orientar(q,n,seg2,.71);
      }
      this.grade(q,n,seg2);}
    return P[n];}
}
const abs2=u=>Math.abs(u-.5)*2;
const bez=(a,b,c,t)=>V(lerp(lerp(a.x,b.x,t),lerp(b.x,c.x,t),t),lerp(lerp(a.y,b.y,t),lerp(b.y,c.y,t),t),lerp(lerp(a.z,b.z,t),lerp(b.z,c.z,t),t));
const esfera=R=>{const y=R()*2-1,a=R()*TAU,r=sqrt(1-y*y);return V(cos(a)*r,y,sin(a)*r);};
const bromelia=(M,p,n,t,R,c=0x6f8a2e)=>{
  if(M?.relevo?.individual){
    // Consumir a mesma sequência da versão simples para preservar os galhos seguintes.
    bromelia(null,p,n,t,R,c);
    roseta(M,p,Math.atan2(n.z,n.x),t*1.6,n.z>0);
    return;
  }
  for(let i=0;i<13;i++){const a=i*2.4,d=V(cos(a),.9+R()*.8,sin(a)).normalize().addScaledVector(n,.35);const f=.6+R()*.6,tom=R()<.2?0xa8923a:c,L=t*(.7+R()*.5),fase=R();if(!M)continue;const C=mult(cor(tom),f);M.fita(p,d,L,t*.085,{queda:1.5,seg:3,c0:mult(C,.5),c1:C,flex:.1,fase,ao0:.4});}};
// Faixas do TreeGen em milímetros. O eixo -Z aponta para fora do tronco.
const tonsEpifitas=[0x547832,0x91ac45,0xc92c16,0xff6324,0xffeaf7,0xfcb8ee,0xa92288,0xffbd32].map(cor);
function epifita(M,faixas,p,angulo,escala){
  const x=cos(angulo),z=sin(angulo),normal=V(x,.65,z).normalize();
  if(M.relevo&&faixas===epifitas.bromelia)return roseta(M,p,angulo,escala,sin(angulo)>0);
  if(faixas===epifitas.orquidea){
    for(const lado of [-1,1]){
      const d=V(x-z*lado,1.25,z+x*lado);
      M.fita(p,d,.31*escala,.071*escala,{seg:3,queda:.85,flex:0,
        c0:tonsEpifitas[0],c1:tonsEpifitas[1],perfil:t=>.1+.9*sin(t*PI)});
    }
  }
  for(const faixa of faixas){
    const q=M.p.length/3,k=faixa[0],linhas=(faixa.length-1)/6;
    // As hastes estreitas somem de perfil se reduzidas a uma fita.
    const haste=k===0&&(linhas<=3||faixas===epifitas.orquidea)?[]:null;
    for(let i=1;i<faixa.length;i+=3){
      const t=Math.floor((i-1)/6)/(linhas-1),a=faixa[i],b=faixa[i+1],c=faixa[i+2];
      const pos=p.clone().addScaledVector(V(-z*a-x*c,b,x*a-z*c),escala*.001);
      if(haste){
        if((i-1)%6===0)haste.push(pos);
        else haste[haste.length-1].lerp(pos,.5);
        continue;
      }
      M.v(pos,k<2?CIMA:normal,0,0,tonsEpifitas[k],3,0,0,k<2?.45+.55*t:.85+.15*t);
    }
    if(haste)M.tubo(haste,haste.map((_,i)=>escala*(linhas===4?[.009,.027,.017,.008][i]:.006)),3,{tipo:3,c:tonsEpifitas[0]});
    else M.grade(q,linhas-1,1);
  }
}
// Referências de formas e suporte, sem importar código do Studio:
// ProcThreeTree @ bbe13c79278018be4f96082447a7b3b89479cad7,
// src/nature/epiphytes.js (orchids, epiphytes), src/hanging/surface.js
// (createSurface) e src/hanging/grow.js (leaf). Aqui o suporte é o decágono
// já emitido por Malha.tubo no primeiro nível de detalhe. Medidas artísticas.
function epifitasFuste(M,tr,sem){
  const R=rng(sem+89347),face=Math.floor(10*R());
  const ponto=(anel,lado)=>V().fromArray(M.p,3*(11*anel+(lado+10)%10));
  for(let i=0;i<2;i++){
    const orquidea=i===1,anel=(orquidea?2:4)+(R()<.48?0:1);
    const lado=(face+(orquidea?2+Math.floor(6*R()):0))%10;
    const casca=ponto(anel,lado).lerp(ponto(anel,lado+1),.18+.64*R());
    const fora=casca.clone().sub(tr[anel]).normalize();
    const lateral=V(-fora.z,0,fora.x).normalize();
    const porte=orquidea?.66+.36*R():.61+.39*R();
    const pe=casca.clone().addScaledVector(fora,.045*porte);
    const inicio=M.a.length;
    // Um colo atravessa a face da casca. As raízes secundárias se curvam
    // em sentidos opostos e voltam à superfície da mesma seção do tronco.
    M.tubo([casca.clone().lerp(tr[anel],.12),pe],[.03*porte,.025*porte],5,
      {tipo:3,c:cor(0x5d6436),ao0:.32,ao1:.67});
    for(const sinal of [-1,1]){
      const fim=ponto(anel,lado+(sinal>0?2:-1));
      const meio=ponto(anel,lado+(sinal>0?1:0)).addScaledVector(fora,.014);
      meio.y-=porte*(.023+R()*.045);
      M.tubo([pe,meio,fim],[.009,.006,.002],3,{tipo:3,c:cor(0x9c9677),ao0:.65,ao1:.46});
    }
    if(orquidea){
      // Pseudobulbo entre o colo e as folhas. A haste floral usa as faixas
      // locais existentes e pode faltar numa planta em fase vegetativa.
      const topo=pe.clone().addScaledVector(fora,.049*porte).addScaledVector(CIMA,.095*porte);
      M.tubo([pe,pe.clone().lerp(topo,.57),topo],[.012,.026,.012],5,{tipo:3,c:cor(0x788838)});
      if(R()<.72)epifita(M,epifitas.orquidea,topo,Math.atan2(fora.z,fora.x),porte);
      else for(const sinal of [-1,1]){
        const d=fora.clone().addScaledVector(lateral,sinal).addScaledVector(CIMA,1.25);
        M.fita(topo,d,.33*porte,.069*porte,{queda:.8,vinco:.12,flex:.04,
          c0:tonsEpifitas[0],c1:tonsEpifitas[1],perfil:t=>.1+.9*sin(PI*t)});
      }
    }else{
      // Folhas externas recurvadas, miolo ereto. As lâminas voltadas ao
      // tronco sobem em vez de atravessar a madeira.
      const folhas=13+Math.floor(R()*5),fase=TAU*R();
      for(let j=0;j<folhas;j++){
        const u=j/(folhas-1),a=fase+j*2.4,velha=u<.18&&R()<.6;
        const d=fora.clone().multiplyScalar(.59+.51*cos(a))
          .addScaledVector(lateral,sin(a)).addScaledVector(CIMA,.49+1.85*u);
        const tom=cor(velha?0x958448:u>.78?0xa9bd48:0x648839);
        M.fita(pe,d,porte*(.58-.31*u)*(.89+.22*R()),porte*(.065-.021*u),
          {seg:4,queda:2.5-2.2*u,vinco:.18,c0:mult(tom,.35),c1:tom,
           flex:.07,fase:R(),ao0:.34,perfil:t=>.08+.92*(1-t*t*t)});
      }
    }
    // A base acompanha a flexão e a fase do anel hospedeiro.
    for(let j=inicio;j<M.a.length;j+=4)M.a[j+1]+=M.a[anel*11*4+1];
  }
}
/** folhosa: tronco, galhos em três níveis dentro de um elipsoide, cartões de ramos na casca da copa */
function folhosa(det,o){
  const M=new Malha(o.relevo),R=rng(o.sem),r=(a,b)=>a+(b-a)*R(),B=det>=1,{H,a,b,hc,nP,nS,nT,cel,tam}=o,C=V(o.dx||0,hc,o.dz||0),casca=cor(o.casca||0xb0a596),flexH=y=>prende(y/H)*.35;
  // tronco
  const topo=V(C.x*.9,hc+b*(o.guia??.35),C.z*.9),base=V(),ctl=V(o.torto||.3,hc*.55,-(o.torto||.3)*.7),nt=9,tr=[],trR=[];for(let i=0;i<=nt;i++){const t=i/nt,p=bez(base,ctl,topo,t);if(i&&i<nt)p.add(V(r(-.05,.05),0,r(-.05,.05)));else{R();R();}tr.push(p);trR.push(o.rt*(1-.78*t-.21*t**9)*(1+(i===0?.75:0)));}
  {tr.splice(1,0,bez(base,ctl,topo,.045));trR.splice(1,0,o.rt*1.12);}tr[0].y-=.25;
  // Desviar o eixo antes de calcular os pontos de inserção dos galhos.
  if(o.regional){
    M.regional=true;
    for(let i=1;i<tr.length;i++){
      const t=i/(tr.length-1);
      tr[i].x+=o.rt*1.3*sin(t*8+o.sem)*t;
      tr[i].z+=o.rt*1.6*sin(t*6+o.sem*.3)*t;
      trR[i]*=1+.1*sin(9*t+o.sem);
    }
  }
  // A derivação do tronco e os pontos de inserção são idênticos nos dois níveis.
  const amostra=B?[0,3,5,8,10]:null;
  M.tubo(B?amostra.map(i=>tr[i]):tr,B?amostra.map(i=>trR[i]):trR,B?5:o.regional?20:10,{c:casca,f0:0,f1:.3,ao0:.85,ao1:.4});
  o.noTronco?.(M,tr,trR);
  if(o.raiz)for(let i=0;i<6;i++){const A=i*1.05+r(0,.5),L=o.rt*r(2.6,4.2);if(B)continue;M.tubo([tr[1].clone(),V(cos(A)*o.rt*1.35,.07,sin(A)*o.rt*1.35),V(cos(A)*L,-.15,sin(A)*L)],[o.rt*.42,o.rt*.3,o.rt*.1],5,{c:casca,ao0:.8,ao1:.6});}
  // copa irregular: o raio do elipsoide varia com a direção
  const calombo=p=>{const A=Math.atan2(p.z-C.z,p.x-C.x),e=(p.y-C.y)/b;return .86+.13*sin(A*3+o.sem+e*2.2)+.1*sin(A*5.3-e*4+o.sem*2)+.07*sin(e*7+A*2);};
  const dentro=(p,k)=>{const q=hypot((p.x-C.x)/a,(p.y-C.y)/b,(p.z-C.z)/a);if(!o.andares)k*=calombo(p);if(q>k){p.sub(C).multiplyScalar(k/q).add(C);}return p;};
  const luzN=(p)=>V((p.x-C.x)/(a*a)*a,(p.y-C.y)/(b*b)*b+.18,(p.z-C.z)/(a*a)*a).normalize();
  const aoDe=p=>{const q=hypot((p.x-C.x)/a,(p.y-C.y)/b,(p.z-C.z)/a),h=(p.y-C.y)/b;return prende(.16+.62*q*q+.3*h,.12,1);};
  const h0=o.h0,h1=o.h1;
  for(let i=0;i<nP;i++){const cam=o.andares?Math.floor(i/(nP/o.andares)):0,t=o.andares?cam/(o.andares-1):(i+.5)/nP,az=o.andares?(i%(nP/o.andares))*TAU/(nP/o.andares)+cam*.7+r(-.25,.25):i*2.4+r(-.35,.35),el=o.andares?0:lerp(o.el0??-.35,1.2,Math.pow(t,1.1))+r(-.1,.1);
    const ini=(()=>{const y=lerp(h0,h1,t);let k=0;while(k<tr.length-2&&tr[k+1].y<y)k++;const s=prende((y-tr[k].y)/(tr[k+1].y-tr[k].y||1));return tr[k].clone().lerp(tr[k+1],s);})();
    const fim=o.andares?V(ini.x+cos(az)*a*lerp(1,.42,t*t)*r(.8,1),ini.y+r(.05,.5),ini.z+sin(az)*a*lerp(1,.42,t*t)*r(.8,1)):C.clone().add(V(cos(az)*cos(el)*a,sin(el)*b,sin(az)*cos(el)*a).multiplyScalar(r(.66,.84)));
    const Lp=ini.distanceTo(fim),ct=ini.clone().lerp(fim,.5).add(V(r(-.12,.12)*Lp,(o.andares?r(-.02,.05):r(-.1,.1)-.06)*Lp,r(-.12,.12)*Lp)),fa=R(),rp=o.rt*lerp(.46,.24,t)*(o.andares?.8:1);
    const np=B?2:o.regional?9:5,PP=[],PR=[];for(let k=0;k<=np;k++){const u=k/np,pt=bez(ini,ct,fim,u);
      if(o.regional){
        const curva=Lp*sin(PI*u)*.085;
        pt.y+=curva*(sin(5*u+fa*4)-.73);
        pt.x+=curva*sin(6*u+az);
        pt.z+=curva*cos(5*u+az);
      }
      PP.push(pt);PR.push(rp*(1-.8*u)*(o.regional?1+.48*(1-u)**8:1));}M.tubo(PP,PR,det===2?2:B?3:6,{c:casca,f0:.12,f1:.5,fase:fa,ao0:.35,ao1:.55});
    o.noRamo?.(PP,PR,fa);
    for(let j=0;j<nS;j++){const tj=lerp(.28,1,(j+r(.3,.9))/nS),q=o.regional?PP[Math.floor(tj*np)].clone().lerp(PP[Math.floor(tj*np)+1],tj*np%1):bez(ini,ct,fim,tj),tg=bez(ini,ct,fim,min(1,tj+.05)).sub(bez(ini,ct,fim,tj-.05)).normalize();let d=esfera(R);if(o.andares)d.y*=.22;const sd=j%2?1:-1;d.multiplyScalar(.8).addScaledVector(tg,.75).addScaledVector(V(-tg.z,0,tg.x),sd*.75);if(!o.andares)d.add(luzN(q).multiplyScalar(.5));d.normalize();
      const Ls=a*r(.3,.46)*(1.15-.45*tj)*(o.ls||1),f2=dentro(q.clone().addScaledVector(d,Ls),o.andares?1.3:.93),c2=q.clone().lerp(f2,.5).add(V(r(-.1,.1)*Ls,r(-.05,.12)*Ls,r(-.1,.1)*Ls)),rs=rp*(1-.75*tj)*.62+.006;
      if(!B||det===1&&j%2===0){const ns=B?1:3,SP=[],SR=[];for(let k=0;k<=ns;k++){SP.push(bez(q,c2,f2,k/ns));SR.push(rs*(1-.75*k/ns));}M.tubo(SP,SR,B?2:4,{c:casca,f0:.3,f1:.7,fase:fa,ao0:.45,ao1:.6});}
      for(let k=0;k<nT;k++){const tk=k===nT-1?1:lerp(.3,1,(k+r(.2,.8))/nT),p=bez(q,c2,f2,tk);let e=esfera(R);if(o.andares){e.y=abs2(R())*.3;}e.addScaledVector(d,.7).add(luzN(p).multiplyScalar(o.andares?.1:.55)).normalize();const Lt=a*r(.09,.17)*(o.lt||1),f3=dentro(p.clone().addScaledVector(e,Lt),o.andares?1.35:.98);if(o.andares)f3.y+=.12;
        if(!B)M.tubo([p,f3],[.013+rs*.25,.005],o.naPonta?2:3,{c:mult(casca,.8),f0:.6,f1:.9,fase:fa,ao0:.6,ao1:.7});
        const nl=luzN(f3),ao=aoDe(f3),n=o.nc;
        M.relevo?.interior?.(M,p,f3,(fa*7+j*.36+k*.61)%1,ao,o.tipoFolha);
        if(!B&&(k===nT-1||o.florada))o.naPonta?.(M,f3,nl,fa,ao);
        for(let w=0;w<n;w++){const x=R(),y=R(),z=R(),g=R(),ti=R(),fs=R(),cl=o.cel2!=null&&g<o.p2?o.cel2:cel;const tom=lerp(.72,1.22,ti)*lerp(.92,1.12,prende((f3.y-hc)/b*.5+.5)),am=o.am||.06;const cc=[tom*(1+am*(x*2-1)*2),tom,tom*(1-am*(x-.3))];
          const usa=det===2?w===0&&k%2===0:!B||(w<(o.ncB||1)),k2=det===2?o.escB*1.34:B?o.escB:1;if(!usa)continue;
          if(o.roseta&&M.relevo?.praca){
            // Folhas largas em verticilos nos andares da sete-copas.
            if(!w)ramoReal(M,p,f3,tam*1.34,fs,ao,18);
            continue;
          }
          if(o.roseta){const nr=V((x-.5)*.9,1,(y-.5)*.9).normalize();if(w)nr.add(V(e.x*.9,0,e.z*.9)).normalize();const dd=V(cos(z*TAU),0,sin(z*TAU));dd.addScaledVector(nr,-dd.dot(nr)).normalize();const pp=f3.clone().add(V((y-.5)*.35*w,.04-w*.16,(x-.5)*.35*w));M.cartao(pp,dd,nr,tam*k2*lerp(.8,1.15,ti),tam*k2*lerp(.8,1.15,ti),cl,{c:cc,flex:.8,fase:fs,ao:prende(ao*.7+.3),nl:nr.clone().addScaledVector(nl,.35),centro:true,dobra:B?0:.12,seg:1});}
          else{const d3=e.clone().multiplyScalar(.55).add(nl.clone().multiplyScalar(.45)).add(V(x-.5,y-.62-(o.pende||0),z-.5).multiplyScalar(1.5)).normalize();const nr=V(g-.5,.62,x-.5).addScaledVector(nl,.55);nr.addScaledVector(d3,-nr.dot(d3)).normalize();const pp=p.clone().lerp(f3,.25+.75*(w+.5)/n).addScaledVector(d3,-tam*.16);const s=tam*k2*lerp(.8,1.2,ti);
            if(M.relevo?.individual&&cl!==14){if(w===0)(o.ramoEspecial??ramoReal)(M,p,f3,s,fs,ao,o.tipoFolha??-1);continue;}
            if(M.relevo&&cl!==14&&w===n-1&&fs>.925&&ao>.47)M.broto(f3,d3,s,fs);
            M.cartao(pp,d3,nr,s*.95,s,cl,{c:cc,flex:.8,fase:fs,ao,nl:nl.clone().multiplyScalar(1.1).addScaledVector(nr,.4),dobra:B||(o.folhasInternasPlanas&&w<n/2)?0:.13,seg:1,espelha:z>.5});}}
      }}
    // Mesmo sem desenhar a bromélia, consumir a receita para preservar o próximo galho.
    if(o.brom&&R()<o.brom){
      if(!B&&o.studio){
        // Na primeira seção após a forquilha, projetar a vertical sobre
        // o plano do ramo. O pé fica dentro do hexágono mesmo em declive.
        const eixo=PP[2].clone().sub(PP[0]).normalize();
        const cima=CIMA.clone().addScaledVector(eixo,-eixo.y).normalize();
        const p=PP[1].clone().addScaledVector(cima,.82*PR[1]);
        const inicio=M.a.length;
        bromelia(M,p,cima.multiplyScalar(.4),.42,R);
        for(let j=inicio;j<M.a.length;j+=4){
          M.a[j+1]+=255*lerp(.12,.5,1/np);
          M.a[j+2]=255*fa;
        }
      }else{
        const p=bez(ini,ct,fim,.12).add(V(0,rp,0));
        bromelia(B?null:M,p,V(0,.4,0),.42,R);
      }
    }
  }
  if(!B&&o.brom&&o.studio)epifitasFuste(M,tr,o.sem);
  else if(!B&&o.brom){
    // Usar os pontos reais do tronco, incluindo os desvios da casca.
    const fixa=(modelo,i,a,s)=>epifita(M,modelo,tr[i].clone().addScaledVector(V(cos(a),0,sin(a)),trR[i]*.94),a,s);
    fixa(epifitas.bromelia,4,o.sem*.64,.78);
    if(o.sem!==57)fixa(epifitas.orquidea,3,o.sem*.63,.95);
    else fixa(epifitas.bromelia,6,2.8,.56);
  }
  return M;}
const F={};
F[0]=(d,relevo)=>folhosa(d,{relevo:relevo?.praca?relevo:false,sem:11,H:11,a:5.7,b:4.5,hc:6.6,rt:.27,torto:.5,h0:2.5,h1:7.4,nP:11,nS:7,nT:6,nc:4,ncB:2,escB:1.4,cel:0,cel2:15,p2:.35,tam:1.0,raiz:1,brom:.25,am:.1,casca:0xa89c8c});
F[1]=(d,relevo)=>folhosa(d,{relevo:relevo?.praca?relevo:false,sem:23,H:8.6,a:4.7,b:3.2,hc:5.3,rt:.24,torto:.9,dx:.5,dz:-.2,h0:2.9,h1:7.6,nP:20,andares:4,nS:6,nT:3,nc:2,ncB:1,escB:1.4,cel:1,tam:.92,roseta:1,raiz:1,brom:.5,guia:.72,am:.12,casca:0x94877a,ls:1.05,lt:1.1});
F[2]=(d,relevo)=>folhosa(d,{relevo:relevo?.praca?relevo:false,sem:37,H:13,a:3.3,b:5.3,hc:8.1,rt:.19,torto:.25,h0:3.6,h1:11.2,nP:16,nS:6,nT:5,nc:5,ncB:2,escB:1.5,cel:2,tam:.92,el0:-.75,guia:.8,pende:.28,am:.08,casca:0xc4bcae,ls:1.15,lt:1.5});
F[3]=d=>folhosa(d,{sem:51,H:8,a:4.1,b:3.2,hc:5.1,rt:.17,torto:.6,h0:1.8,h1:5.6,nP:9,nS:7,nT:5,nc:5,ncB:2,escB:1.45,cel:4,cel2:3,p2:.4,tam:.78,am:.06,casca:0xa39a8c});
F[4]=(d,relevo)=>{const M=new Malha(relevo?.praca?relevo:false),R=rng(5),r=(a,b)=>a+(b-a)*R(),B=d===1,H=9.6,P=[],Q=[];const n=B?4:12;for(let i=0;i<=n;i++){const t=i/n;P.push(V(sin(t*2.2)*.28,t*H-(i?0:.2),sin(t*1.7+.4)*.2-.08));Q.push(.17*(1-.32*t)*(1+.13*sin(t*3.1))*(i?1:1.55));}M.tubo(P,Q,B?6:12,{tipo:2,c:cor(0xc4a988),f0:0,f1:.35,ao0:.9,ao1:.6});const T=P[n];
  const N=B?15:23;for(let i=0;i<N;i++){const t=(i+.5)/N,p=T.clone().add(V(0,.15+t*.45,0)),az=i*2.4+r(-.2,.2);const f=r(.85,1.15);M.fronde(p,az,lerp(-.25,1.3,Math.pow(t,.8)),r(3.1,3.7),{queda:lerp(1.5,2.3,t),W:.78,angs:B?[.2]:[.6,-.12],pend:B?.95:.85,n:B?5:9,seg2:B?1:2,c:[f*1.08,f,f*.85],ao:lerp(.5,1,t),fase:R(),torce:.25,flex:.75,rr:B?0:.028});}
  for(let i=0;i<(B?2:5);i++){const az=i*1.35+.4;M.fronde(T.clone().add(V(0,.05,0)),az,-.7-R()*.4,2.6,{queda:.8,W:.5,angs:[-.3],pend:1,n:B?3:6,seg2:1,c:[1.9,1.05,.55],ao:.7,fase:R(),flex:.4,raq:cor(0x8a6a3c)});}
  for(let i=0;i<2;i++){const az=i*2.6+1,h=V(cos(az),0,sin(az)),p=T.clone().addScaledVector(h,.45).add(V(0,.12,0));for(let k=0;k<(B?1:2);k++){const s=V(cos(az+k*1.57),0,sin(az+k*1.57)),q=M.p.length/3;for(let j=0;j<=1;j++)for(let x=0;x<=1;x++){const U=uvA(13,.52+.46*x,1-j);M.v(p.clone().addScaledVector(s,(x-.5)*.6).add(V(0,-j*1.15,0)),h.clone().add(V(0,.4,0)),U[0],U[1],[1.1,1.1,1],0,.2,.3,.95);}M.grade(q,1,1);}}
  return M;};
F[5]=(d,relevo)=>{const M=new Malha(relevo?.praca?relevo:false),R=rng(9),r=(a,b)=>a+(b-a)*R(),B=d===1,H=8.6,P=[],Q=[],n=B?3:9;for(let i=0;i<=n;i++){const t=i/n;P.push(V(sin(t*1.8)*.16,t*H-(i?0:.2),sin(t*2.3)*.1));Q.push(.125*(1-.3*t)*(i?1:1.7));}M.tubo(P,Q,B?5:10,{tipo:2,c:cor(0xcdb998),f0:0,f1:.35,ao0:.9,ao1:.75});const T=P[n],pv=[0,.3,.75,1.2].map(y=>T.clone().add(V(0,y,0)));M.tubo(pv,[.125,.135,.1,.055],B?5:9,{tipo:3,c:s=>s<.05?cor(0x7a6a42):cor(s<.5?0x6f9440:0x7fa34a),f0:.35,f1:.4,ao0:.8,ao1:.7});
  const N=B?11:14;for(let i=0;i<N;i++){const t=(i+.5)/N,f=r(.88,1.12);M.fronde(T.clone().add(V(0,1.0+t*.2,0)),i*2.4+r(-.2,.2),lerp(.12,1.38,t),r(2.5,2.95),{queda:lerp(1.05,1.7,t),W:.66,angs:B?[.12]:[.32,.02],pend:.5,n:B?5:9,seg2:B?1:2,c:[f*.92,f*1.02,f*.9],ao:lerp(.6,1,t),fase:R(),torce:.08,flex:.65,rr:B?0:.026,raq:cor(0x8fa552)});}
  if(!B)for(let i=0;i<7;i++){const a=i*.9;M.fita(T.clone().add(V(cos(a)*.1,-.03,sin(a)*.1)),V(cos(a),.1,sin(a)),.7,.03,{queda:2.2,seg:3,c0:cor(0xc9b27a),c1:cor(0x9b7d4c),flex:.1});}
  return M;};
F[6]=(d,relevo=false,subBosque=false)=>{const M=new Malha(relevo),R=rng(61),r=(a,b)=>a+(b-a)*R(),C=V(0,.8,0);for(let i=0;i<9;i++){
    M.galho();
    const a=i*2.4,l=r(.4,.75),p=V(cos(a)*l,r(.8,1.25),sin(a)*l);
    M.tubo([V(cos(a)*.08,-.05,sin(a)*.08),V(cos(a)*l*.6,.5,sin(a)*l*.6),p],[.022,.014,.006],3,{c:cor(0x8c7c68),f1:.4,ao0:.4,ao1:.4});
    if(relevo?.individual){
      const raiz=p.clone().multiplyScalar(.53);
      for(let k=0;k<10;k++){
        const b=a+2.4*k,f=(k*.37+i*.21)%1;
        const ini=raiz.clone().lerp(p,k/10),fim=ini.clone().add(V(.37*cos(b),.12+.26*f,.37*sin(b)));
        ramoReal(M,ini,fim,.73,f,.78+.022*k,6);
      }
    }else if(relevo)for(let k=-1;k<=1;k++){
      const fase=(i*.618+k*.27+1)%1;
      M.lamina(p,a+k*1.05,.15+.72*fase,.17+.09*fase,.092+.024*fase,fase,.4);
    }
  }
  if(relevo?.individual)return M;
  M.cartoes=M.p.length/3;
  for(let i=0;i<(subBosque?120:150);i++){const e=esfera(R);if(e.y<-.55)e.y*=-.6;const q=Math.cbrt(r(.25,1)),p=V(e.x*.78*q,.82+e.y*.68*q,e.z*.78*q),nl=V(e.x,e.y+.25,e.z).normalize(),dd=nl.clone().multiplyScalar(.7).add(V(r(-.7,.7),r(-.2,.8),r(-.7,.7))).normalize(),nr=V(r(-.5,.5),.7,r(-.5,.5));nr.addScaledVector(dd,-nr.dot(dd)).normalize();const f=r(.75,1.2),s=r(.36,.52);M.cartao(p.addScaledVector(dd,-s*.4),dd,nr,s,s,R()<(subBosque?.16:.4)?5:15,{c:[f*1.02,f,f*.9],flex:.35,fase:R(),ao:prende(.2+.75*q*q+.2*e.y,.15,1),nl:nl.addScaledVector(nr,.35),dobra:relevo&&q<.84?0:.1});}
  // Ramos baixos saem junto ao colo. Reutilizam o atlas e o lote do arbusto.
  if(subBosque)for(let i=0;i<18;i++){
    const a=i*2.4+r(-.22,.22),x=cos(a),z=sin(a),el=r(.22,.83);
    const dir=V(x*cos(el),sin(el),z*cos(el)),n=V(-x*sin(el),cos(el),-z*sin(el));
    M.cartao(V(.09*x,.035,.09*z),dir,n,r(.24,.51),r(.44,.89),i%3?2:4,
      {dobra:.11,flex:.16,fase:R(),ao:.48+.36*el,c:[.88,1.04,.84]});
  }
  return M;};
F[7]=(d,relevo)=>{const M=new Malha(relevo),R=rng(71),r=(a,b)=>a+(b-a)*R();for(let i=0;i<8;i++){const a=i*.785;M.fita(V(cos(a)*.04,0,sin(a)*.04),V(cos(a)*.5,1,sin(a)*.5),.32,.07,{queda:.4,seg:2,c0:cor(0x5d4a30),c1:cor(0x8a7a48),flex:.05});}
  for(let i=0;i<16;i++){const t=(i+.5)/16,az=i*2.4+r(-.2,.2),el=lerp(.35,1.42,t),h=V(cos(az)*cos(el),sin(el),sin(az)*cos(el)),L=r(.5,.78),p=V(h.x*.05,.1,h.z*.05),q=p.clone().addScaledVector(h,L*.55),e=p.clone().addScaledVector(h,L).add(V(0,-.05*(1-t),0));M.tubo([p,q,e],[.014,.01,.007],3,{tipo:3,c:cor(0xa5a558),f1:.25,ao0:.4,ao1:.9});
    const dd=h.clone().add(V(0,-.25*(1-t),0)).normalize(),nr=V(-cos(az)*sin(el),cos(el)+.15,-sin(az)*sin(el));nr.addScaledVector(dd,-nr.dot(dd)).normalize();const f=r(.8,1.15),s=r(1.0,1.2);M.cartao(e.addScaledVector(dd,-s*.17),dd,nr,s,s,6,{c:t<.2?[1.25*f,.95*f,.55*f]:[f*1.05,f,f*.85],flex:.3,fase:R(),ao:lerp(.65,1,t),nl:nr.clone().add(V(0,.5,0)),dobra:.17,seg:3});}return M;};
F[8]=(d,relevo)=>{const M=new Malha(relevo),R=rng(81),r=(a,b)=>a+(b-a)*R(),P=[V(0,-.1,0),V(.02,.18,0),V(.03,.42,.02),V(.03,.6,.02)];M.tubo(P,[.09,.075,.06,.04],8,{tipo:2,c:cor(0x8d7a60),ao0:.8,ao1:.6});for(let i=0;i<13;i++){const t=(i+.5)/13,f=r(.95,1.3);M.fronde(P[2].clone().add(V(0,.03+t*.14,0)),i*2.4+r(-.2,.2),lerp(.25,1.42,t),r(1.05,1.35),{queda:lerp(1.2,1.6,t),W:.27,angs:[.38],pend:.45,n:7,seg2:2,c:[f*1.25,f*1.08,f*.75],ao:lerp(.65,1,t),fase:R(),torce:.1,flex:.35,rr:.011,raq:cor(0xb3a850)});}return M;};
F[9]=(d,relevo)=>{const M=new Malha(relevo),R=rng(91),r=(a,b)=>a+(b-a)*R();for(let i=0;i<64;i++){const a=r(0,TAU),q=sqrt(R())*.17,l=r(.48,.86),inc=q*2.1+r(.02,.3),f=r(.65,1.25),am=R()<.07,C=mult(cor(am?0xa89a4a:0x5f8a2a),f);M.fita(V(cos(a)*q,-.02,sin(a)*q),V(cos(a+r(-.5,.5))*inc,1,sin(a+r(-.5,.5))*inc),l,r(.013,.021),{queda:r(.3,1.1),seg:4,c0:mult(C,.75),c1:[C[0]*1.5,C[1]*1.35,C[2]],flex:.32,fase:R(),ao0:.4,ao1:1,nCima:.7});}
  for(let i=0;i<3;i++){const a=r(0,6),p=V(cos(a)*.16,r(.66,.8),sin(a)*.16);M.fita(V(cos(a)*.05,0,sin(a)*.05),V(cos(a)*.17,1,sin(a)*.17),p.y,.007,{queda:.05,seg:1,c0:cor(0x5f8a2a),flex:.3});for(let k=0;k<3;k++){const b=k*2.1;M.fita(p,V(cos(b),.35,sin(b)),.024,.02,{queda:.6,seg:1,c0:[.8,.8,.72],flex:.3,ao0:1,perfil:v=>v?.6:.7});}}return M;};
F[10]=(d,relevo)=>{const M=new Malha(relevo),R=rng(101),r=(a,b)=>a+(b-a)*R();for(let i=0;i<13;i++){const a=i*2.4,q=i?r(.05,.13):0,n=V(cos(a)*r(.2,.8)*(i?1:0),1,sin(a)*r(.2,.8)*(i?1:0)).normalize(),dd=V(cos(a),0,sin(a));dd.addScaledVector(n,-dd.dot(n)).normalize();const f=r(.8,1.15),s=r(.2,.3);M.cartao(V(cos(a)*q,max(.05,.05+(1-q*6.5)*.12+r(-.03,.03)),sin(a)*q),dd,n,s,s,7,{c:[f,f,f],flex:.06,fase:R(),ao:r(.7,1),nl:n.clone().add(V(0,.5,0)),centro:true,dobra:.12,seg:2});}return M;};
F[11]=(d,relevo)=>{const M=new Malha(relevo),R=rng(111),r=(a,b)=>a+(b-a)*R();for(let i=0;i<9;i++){const a=i*2.4,l=r(.12,.26),t=V(cos(a)*l,r(.22,.36),sin(a)*l);M.tubo([V(cos(a)*.03,0,sin(a)*.03),t],[.007,.004],3,{c:cor(0x7d6a4c),f1:.12,ao0:.4,ao1:.6});for(let k=0;k<4;k++){const dd=V(cos(a+k*1.6)*r(.3,.9),1,sin(a+k*1.6)*r(.3,.9)).normalize(),nr=V(r(-1,1),.35,r(-1,1));nr.addScaledVector(dd,-nr.dot(dd)).normalize();const f=r(.85,1.2),s=r(.24,.34);M.cartao(t.clone().multiplyScalar(k<2?1:.6).addScaledVector(dd,-.05),dd,nr,s,s,k===3?15:10,{c:[f,f,f*1.2],flex:.16,fase:R(),ao:k<2?1:.6,nl:V(t.x,.4,t.z).normalize().addScaledVector(nr,.3),dobra:.1});}}return M;};
F[12]=(d,relevo)=>{const M=new Malha(relevo),R=rng(121),r=(a,b)=>a+(b-a)*R();for(let i=0;i<7;i++){const a=i*2.4,q=i?r(.09,.2):0,h=i?r(.1,.26):.32,T=V(cos(a)*q*1.3,h,sin(a)*q*1.3);M.tubo([V(cos(a)*q*.4,-.02,sin(a)*q*.4),T],[.011,.008],3,{c:cor(0x8a7c5c),ao0:.4,ao1:.5});for(let k=0;k<12;k++){const t=k/12,b=k*2.4+i,e=lerp(.1,1.35,t),qd=Math.floor(R()*3.6)&3,f=r(.85,1.2);M.fita(T.clone().add(V(0,(t-.6)*.12,0)),V(cos(b)*cos(e),sin(e),sin(b)*cos(e)),r(.24,.36),.075,{queda:1.1,seg:3,cel:12,ut:[qd/4+.012,qd/4+.238],c0:[f*.95,f*.95,f*.8],c1:[f*1.15,f*1.1,f*.9],vinco:.16,flex:.12,fase:R(),ao0:.4,ao1:.7+.3*t,nCima:.55});}}return M;};
// Brácteas em forma de canoa, alternadas no eixo da inflorescência.
// A crista central fica abaixo da borda e sobe na ponta amarela.
function inflorescencia(M,p,eixo,az){
  const fase=az/TAU;
  M.tubo([p,p.clone().addScaledVector(eixo,.421)],[.007,.0025],6,
    {tipo:3,c:t=>cor(t?0xe65a21:0x943419),f0:.2,f1:.32,fase});
  for(let j=0;j<7;j++){
    const t=j/6,h=.036+.36*t,l=(.122-.06*t)*(1+.055*sin(j*7+az));
    const a=az+PI*j+.14*j,dir=V(cos(a),0,sin(a));
    dir.addScaledVector(eixo,-dir.dot(eixo)).normalize();
    const lat=V().crossVectors(eixo,dir),base=p.clone().addScaledVector(eixo,h);
    const q=M.p.length/3,flex=.2+.12*h/.421;
    for(let k=0;k<=5;k++){
      const u=k/5,w=.085*(1-u)+.17*sin(PI*u)+.009;
      for(let i=-2;i<=2;i++){
        const v=i*.5,borda=v*v;
        const ponto=base.clone().addScaledVector(dir,l*u)
          .addScaledVector(lat,l*(w*v+.07*u*u*sin(j+az)))
          .addScaledVector(eixo,l*(u*u*(.58+.23*t)-.065*sin(PI*u)+borda*w*1.14));
        const n=dir.clone().multiplyScalar(.18+u).addScaledVector(eixo,-1).addScaledVector(lat,v*1.6);
        const tom=cor([0x992019,0xd62410,0xec3910,0xf5490b,0xff7312,0xffca37][k]);
        // U negativo identifica as brácteas no material de cor sólida.
        M.v(ponto,n,-1-u,v,mult(tom,.8+.25*borda+.09*sin(j+az)),3,flex,fase,.69+.3*u);
      }
    }
    M.orientar(q,5,4,.77);M.grade(q,5,4);
    if(j<4){
      const raiz=base.clone().addScaledVector(dir,l*.31).addScaledVector(eixo,l*.08);
      const meio=raiz.clone().addScaledVector(eixo,l*.24);
      M.tubo([raiz,meio,meio.clone().addScaledVector(dir,l*.18).addScaledVector(eixo,l*.1)],
        [.005,.004,.001],4,{tipo:3,c:s=>cor(s<.5?0xe58713:0xffda51),f0:flex,f1:flex,fase});
    }
  }
}
const paletas=(M,R,{n,plano,pec,lam,larg,c,el0,el1,queda,bract})=>{const r=(a,b)=>a+(b-a)*R();for(let i=0;i<n;i++){const t=(i+.5)/n;let az,el;if(plano){const s=i%2?1:-1,u=1-Math.floor(i/2)/(n/2);az=(s>0?0:PI)+r(-.09,.09);el=PI/2-(u-1/(n/2))*1.22-.03;}else{az=i*2.4+r(-.3,.3);el=lerp(el0,el1,t);}const h=V(cos(az)*cos(el),sin(el),sin(az)*cos(el)),P0=plano?V(cos(az)*.012*i*.5,.1+i*.006,0):V(cos(az)*.05,-.02,sin(az)*.05),L=pec*r(.85,1.12),p1=P0.clone().addScaledVector(h,L*.5),p2=P0.clone().addScaledVector(h,L);
    const tom=r(.8,1.1);
    if(M.relevo&&!plano){
      p1.y-=.017;
      M.tubo([P0,p1,p2],[.023,.014,.008],8,{tipo:4,
        c:s=>mult(cor(s===0?0x683f28:s<1?0x637d32:0xa3b753),tom),f1:.25,ao0:.53,ao1:.97});
    }else M.tubo([P0,p1,p2],[plano?.032:.017,plano?.017:.011,.008],4,{tipo:3,c:mult(cor(plano?0x8fa05a:0x7f9c48),tom),f1:.25,ao0:.45,ao1:.9});const f=r(.8,1.2)*c;M.fita(p2.addScaledVector(h,-.02),h.clone().add(V(0,.1,0)),lam*r(.85,1.1),larg,{queda:queda*(plano?lerp(1.4,.5,t):1),seg:6,cel:11,c0:[f*.95,f,f*.9],c1:[f*1.12,f*1.05,f*.85],vinco:.13,flex:.5,fase:R(),ao0:.7,ao1:1,nCima:plano?.35:.55,eixo:plano?V(r(-.35,.35),0,1).normalize():CIMA});}
  for(let i=0;i<(bract||0);i++){const a=i*2.1+.6,p=V(cos(a)*.12,.35+i*.08,sin(a)*.12),dd=V(cos(a)*.35,1,sin(a)*.35).normalize();M.tubo([V(cos(a)*.04,0,sin(a)*.04),p],[.012,.009],3,{tipo:3,c:cor(0x7f9c48),f1:.2});
    if(M.relevo){inflorescencia(M,p,dd,a);continue;}
    for(let k=0;k<2;k++){const nr=V(cos(a+k*1.57),0,sin(a+k*1.57));nr.addScaledVector(dd,-nr.dot(dd)).normalize();const s=V().crossVectors(dd,nr),q=M.p.length/3;for(let j=0;j<2;j++)for(let x=0;x<2;x++){const U=uvA(13,.01+x*.48,j);M.v(p.clone().addScaledVector(s,(x-.5)*.24).addScaledVector(dd,j*.46),V(nr.x*.5,1,nr.z*.5),U[0],U[1],[1.1,1,1],0,.25,.4,1);}M.grade(q,1,1);}}};
F[13]=(d,relevo)=>{const M=new Malha(relevo);paletas(M,rng(131),{n:11,pec:.42,lam:.72,larg:.3,c:1.25,el0:.75,el1:1.45,queda:.95,bract:3});return M;};
F[14]=(d,relevo)=>{const M=new Malha(relevo);M.tubo([V(0,-.05,0),V(0,.12,0)],[.09,.075],7,{tipo:2,c:cor(0x8d7a60)});paletas(M,rng(141),{n:18,plano:1,pec:.78,lam:.95,larg:.36,c:.98,el0:0,el1:0,queda:.75});return M;};
// ipê-amarelo em flor: galhos à vista, copa aberta de cachos amarelos e um pouco de folha nova por baixo
F[15]=d=>folhosa(d,{sem:57,H:10.6,a:3.7,b:4.3,hc:6.5,rt:.17,torto:.35,h0:2.7,h1:8.4,el0:-.45,nP:13,nS:7,nT:5,nc:3,ncB:2,escB:1.35,cel:14,cel2:0,p2:.05,tam:.78,am:.03,brom:.2,casca:0xb3ac98});
// Folhosas regionais: eixos do TreeGen em centímetros, raio em mm.
// Cada broto dá origem a dois planos de folhas. À distância fica um
// plano maior a cada dois brotos, sem mudar as fases ou sortear outra copa.
function ramificada(det,eixos,corCasca,tamanho,tipo){
  const M=new Malha(),B=det===1,casca=cor(corCasca);
  let broto=0;
  const fruto=cor(tipo===17?0xf0441b:0xeabc44);
  const largura=tipo===17?1.14:1;
  const ponto=(a,i)=>V(a[i]*.01*largura,a[i+1]*.01,a[i+2]*.01*largura);
  for(const eixo of eixos){
    const nivel=eixo[0],raio=eixo[1]*.001,pts=[];
    if(nivel===3&&B&&broto++%2)continue;
    const fim=ponto(eixo,eixo.length-3);
    const fase=(Math.abs(fim.x*17+fim.z*11+fim.y*13)%1);
    if(nivel<3){
      if(B&&nivel===2&&raio<.014)continue;
      const salto=B?(nivel===1?3:2):1;
      for(let j=2;j<eixo.length-3;j+=3*salto)pts.push(ponto(eixo,j));
      pts.push(fim);
      if(!nivel)pts[0].y=-.2;
      const raios=pts.map((_,i)=>raio*(1-.84*i/(pts.length-1))*(i===0&&!nivel?1.45:1));
      M.tubo(pts,raios,B?[6,3,2][nivel]:[10,5,3][nivel],{
        c:casca,fase,f0:nivel*.14,f1:.28+nivel*.19,ao0:nivel?.45:.88,ao1:.54});
      continue;
    }
    const base=ponto(eixo,2),d=fim.clone().sub(base).normalize();
    if(!d.lengthSq())d.copy(CIMA);
    const exterior=V(fim.x,fim.y-3.3,fim.z).normalize();
    const luz=prende(.43+.11*(fim.y-2)+.1*hypot(fim.x,fim.z),.38,1);
    const tom=1.05+.39*fase;
    // Frutos pequenos nos ramos externos, na mesma malha e só de perto.
    if(tipo&&!B&&fase>.86&&hypot(fim.x,fim.z)>1.45){
      const r=tipo===17?.018:.023;
      M.tubo([fim,fim.clone().add(V(0,-r,0)),fim.clone().add(V(0,-2*r,0))],
        [.004,r,.004],4,{tipo:3,c:fruto,f0:.74,f1:.74,fase,ao0:luz,ao1:luz});
    }
    const centro=base.lerp(fim,.88);
    for(let i=0;i<(B?1:2);i++){
      const n=V(.4-fase,1,fase-.5).addScaledVector(exterior,.45);
      if(i)n.crossVectors(d,n);
      n.addScaledVector(d,-d.dot(n)).normalize();
      const s=tamanho*(B?1.765:1)*(.86+.28*fase);
      M.cartao(centro,d,n,s*.92,s,i?15:tipo===18?4:0,{centro:true,dobra:B||i?0:.1,
        nl:exterior.clone().addScaledVector(CIMA,.42),ao:luz,flex:.74,fase,
        espelha:fase>.5,c:tipo===17&&fase>.93?[tom*1.7,tom*.74,tom*.62]:tipo===18?[tom*1.28,tom*1.15,tom*.88]:[tom*1.08,tom,tom*.91]});
    }
  }
  return M;
};
F[16]=d=>ramificada(d,aroeira,0xa88d7a,.68,0);
F[17]=d=>ramificada(d,pitanga,0xc19c78,.49,17);
F[18]=d=>ramificada(d,araca,0xd2b897,.46,18);

// A raque segue a curva exportada em vez de uma parábola genérica.
function curva(eixo,salto=1){
  const pontos=[];
  for(let i=2;i<eixo.length;i+=3*salto)pontos.push(V(eixo[i],eixo[i+1],eixo[i+2]).multiplyScalar(.01));
  return pontos;
}
F[19]=det=>{
  const M=new Malha(),B=det===1,P=curva(jucara[0],B?2:1);
  P[0].y=-.16;
  M.tubo(P,P.map((_,i)=>i===0?.16:.109-.025*i/(P.length-1)),B?5:10,
    {tipo:2,c:cor(0xada898),f1:.28,ao0:.8,ao1:.67});
  const topo=P.at(-1);
  M.tubo([topo.clone().add(V(0,-1,0)),topo],[.112,.09],B?5:9,
    {tipo:3,c:cor(0x769048),f0:.25,f1:.32,ao1:.65});
  for(let i=1;i<jucara.length;i++){
    const eixo=curva(jucara[i],B?2:1),u=i/(jucara.length-1);
    M.frondeCurva(eixo,{W:.51,angs:B?[.14]:[.32,-.09],pend:.55,
      c:[.76+.42*u,.86+.38*u,.72+.22*u],ao:.6+.4*u,fase:u,
      flex:.72,rr:B?0:.017,torce:.13,seg2:B?1:2});
  }
  return M;
};
F[20]=(d,relevo)=>{
  const M=new Malha(relevo);
  for(let i=0;i<samambaia.length;i++){
    const u=i/samambaia.length;
    M.frondeCurva(curva(samambaia[i]),{W:.073,angs:[.16],pend:.16,seg2:1,
      c:[1.47-.6*u,1.44-.5*u,.79],ao:1-.32*u,fase:u,flex:.35,rr:0,torce:.15});
  }
  return M;
};
// Cultivos da cena rural. Escala e arquitetura visual aproximadas, em metros.
function bananeira(prata){
  const M=new Malha(),H=prata?3.05:2.22,R=rng(prata?213:212);
  const haste=cor(0x879044),topo=V(.06,H,0);
  M.tubo([V(0,-.15,0),V(.02,H*.65,0),topo],[.19,.14,.11],7,
    {tipo:3,c:t=>mult(haste,.65+t*.6),ao0:.7,f1:.15});
  for(let i=0;i<12;i++){
    const t=i/12,a=i*2.4+R()*.24,e=.03+t*1.49,d=V(cos(a)*cos(e),sin(e),sin(a)*cos(e));
    const p=topo.clone().add(V(0,t*.44-.25,0)),b=p.clone().addScaledVector(d,.48);
    M.tubo([p,b],[.045,.029],3,{tipo:3,c:haste,f0:.12,f1:.24});
    const f=.93+R()*.45;
    M.fita(b,d,1.64+.6*R(),prata?.68:.79,{cel:11,seg:6,vinco:.1,queda:1.6-t*.95,
      c0:[f*.69,f*.85,f*.5],c1:[f*1.14,f*1.16,f*.81],fase:R(),flex:.69});
  }
  // Folhas velhas pendentes, perfilhos e coração sob as pencas verdes.
  for(let i=0;i<4;i++){
    const a=i*1.57,d=V(cos(a),-.4,sin(a));
    M.fita(V(0,H-.46,0),d,1.35,.28,{queda:3,seg:4,cel:11,c0:[1.45,.76,.32],c1:[2,.8,.3]});
    M.fita(V(-.36,0,.22),V(d.x,1.7,d.z),1.35,.33,{cel:11,seg:4,queda:.92,c0:[1,1.25,.6]});
  }
  M.tubo([topo,V(.58,H+.08,0),V(.69,H-.42,0),V(.69,H-1.34,0)],[.048,.043,.035,.015],5,{tipo:3,c:haste});
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
    const a=(i+j*.5)*PI/4,p=V(.69,H-.46-j*.107,0),d=V(cos(a),0,sin(a));
    M.tubo([p,p.clone().addScaledVector(d,.13),p.clone().addScaledVector(d,.184).add(V(0,.093,0))],
      [.02,.042,.019],3,{tipo:3,c:cor(j%2?0x93b435:0xaac747)});
  }
  M.tubo([V(.69,H-1.21,0),V(.69,H-1.32,0),V(.69,H-1.53,0)],[.034,.092,.006],6,{tipo:3,c:cor(0x952645)});
  return M;
}
F[21]=()=>bananeira(false);
F[22]=()=>bananeira(true);
function palmito(touceira){
  const M=new Malha();
  for(let j=0;j<(touceira?3:1);j++){
    const h=j?.72:touceira?1.15:1.52,p=V(j===1?.29:j===2?-.26:0,h,j*.09);
    M.tubo([V(0,-.09,0),p.clone().multiplyScalar(.65),p],[.09,.072,.055],6,
      {tipo:2,c:cor(touceira?0x819449:0xa7ac90),f1:.24});
    M.tubo([p.clone().multiplyScalar(.68),p],[.08,.065],5,{tipo:3,c:cor(0x7da143),f1:.24});
    const n=j?4:9;
    for(let i=0;i<n;i++){
      const u=(i+.5)/n;
      M.fronde(p,i*2.4+j*2,.06+1.39*u,(j?.96:1.65)*(1.05-.16*u),{
        W:j?.2:.34,n:5,angs:[.14],seg2:1,rr:0,queda:1.55-.65*u,pend:.6,
        c:touceira?[1.16,1.32,.79]:[.82,1.08,.94],ao:.64+.36*u,fase:u});
    }
  }
  return M;
}
F[23]=()=>palmito(false);
F[24]=()=>palmito(true);
export const N_BASE=21,N_ESP=25;
/** nomes só para depuração */
export const NOMES=['folhosa densa','sete-copas','esguia','quaresmeira','jerivá','palmeira-real','arbusto','leque','palmeirinha','touceira','begônia','flor rosa','dracena','helicônia','ravenala','ipê-amarelo','aroeira-vermelha','pitangueira','araçazeiro','palmito-juçara','samambaia','banana-caturra','banana-prata','palmeira-real-australiana jovem','pupunheira'];
export function arbustoBaixo(){return finalizarModelo(F[6](0,false,true));}
import {samambaiaReal} from './samambaiaReal.js';
import {touceiraReal} from './touceiraReal.js';
import {florRosaReal} from './florRosaReal.js';
const rasteiras={9:touceiraReal,11:florRosaReal,20:samambaiaReal};
export const tiposSubbosque=Object.keys(rasteiras).map(Number);
export function modelo(i,det,relevo=false){
  if(det===0&&relevo?.individual&&rasteiras[i]){
    const m=new Malha(relevo);
    rasteiras[i](m);
    return finalizarModelo(m);
  }
  const m=F[i](det,det===0&&relevo);
  if(det===0)relevo?.detalharBase?.(m);
  return finalizarModelo(m);
}
// Primitivas do atlas e dos modelos de mata.
export {Malha,folhosa,V,cor,epifita,epifitas,aroeira,pitanga,araca,jucara};
export function finalizarModelo(malha){
  const g=malha.geo();
  g.computeBoundingBox();
  const altura=g.boundingBox.max.y,c=V(0,altura/2,0),p=g.attributes.position,v=V();
  const cores=g.attributes.cor.array,tipos=g.attributes.aV.array;
  let s=0;
  for(let k=0;k<p.count;k++){
    v.fromBufferAttribute(p,k);
    if(v.y<0)v.y=0;
    s=max(s,v.distanceTo(c));
    // Folhas verdes mais frias na base e brotação clara nas pontas.
    // O mesmo gradiente vai para a malha reduzida e o atlas distante.
    const j=3*k;
    if(tipos[4*k]!==0||cores[j+1]<cores[j]||cores[j+1]<cores[j+2])continue;
    const topo=prende(v.y/altura);
    cores[j]=min(255,Math.round(cores[j]*(.83+.30*topo)));
    cores[j+1]=min(255,Math.round(cores[j+1]*(.91+.17*topo)));
    cores[j+2]=min(255,Math.round(cores[j+2]*(1.10-.17*topo)));
  }
  g.userData={cy:c.y,raio:s};
  if(malha.bromelias)g.userData.bromelias=malha.bromelias;
  if(malha.inicios)prepararGalhos(g,malha.inicios,malha.cartoes);
  return g;
}
