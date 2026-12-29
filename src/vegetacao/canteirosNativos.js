import {Float32BufferAttribute} from 'three';
import {rng} from './folhas.js';
import {florada} from './floradasNativas.js';
// Versões instanciáveis para o passeio. As duas resoluções conservam
// os eixos, cores, contornos e fases do vento, inclusive no atlas distante.
import {Malha,V,cor,finalizarModelo} from './modelos.js';
const {sin,cos,PI}=Math;
const radial=a=>V(cos(a),0,sin(a));
const haste=cor(0x819040),branco=cor(0xfff8df),ouro=cor(0xffbe23);
const verde=cor(0x59813b),lima=cor(0x86a746),vinho=cor(0x984631);
const carmim=cor(0xda2938),laranja=cor(0xf8461a);
// Costus arabicus. Três peças estreitas atrás de um labelo largo,
// côncavo na base e recurvado para baixo na margem livre.
function florCostus(m,p,a,perto){
  const frente=radial(a),lado=radial(a+PI/2),neve=cor(0xfffdf6);
  for(let k=-1;k<=2;k++){
    const labelo=k===2,q=m.p.length/3;
    const n=perto?(labelo?8:6):2,col=perto?(labelo?10:4):(labelo?4:1);
    for(let j=0;j<=n;j++){
      const u=j/n;
      for(let i=0;i<=col;i++){
        const v=2*i/col-1;
        const w=labelo?.005+.034*sin(2.1*u):.003+.009*sin(PI*u);
        const x=labelo?.074*u:.031*u+.012*sin(PI*u);
        const y=labelo?.105*u-.084*u*u+w*v*v*.46+.003*sin(12*v)*u**4
          :(.086-.022*Math.abs(k))*u+.004*v*v;
        const z=w*v+(labelo?0:k*.027*u);
        const pt=p.clone().addScaledVector(frente,x).addScaledVector(lado,z);
        pt.y+=y;
        m.v(pt,V(0,1,0),2+u,4+i/col,neve,3,.21,.5,.68+.32*u);
      }
    }
    m.grade(q,n,col);m.orientar(q,n,col,.96);
  }
}

// A faixa UV da corola vai do tubo à margem e dá uma volta nos cinco lobos.
function petunia(m,p,a,fase,perto){
  const eixo=radial(a).multiplyScalar(.4+fase*.5);
  eixo.y=1;eixo.normalize();
  const lado=radial(a+PI/2),frente=V().crossVectors(lado,eixo);
  const q=m.p.length/3,n=perto?9:2,k=perto?35:10,L=.031+.006*fase;
  const purpura=cor(0xb23ba6),veia=cor(0x54144f),fauce=cor(0xfffcfa);
  for(let j=0;j<=n;j++)for(let i=0;i<=k;i++){
    const u=j/n,b=i*2*PI/k,lobo=cos(5*b);
    const r=L*(.096+.19*u+.72*u**3)*(1+.105*lobo*u);
    const h=L*(.67*(1-(1-u)**2)+.08*u*sin(b*5+fase)+.042*u*sin(13*b));
    const pos=p.clone().addScaledVector(eixo,h).addScaledVector(lado,r*cos(b)).addScaledVector(frente,r*sin(b));
    // Uma nervura principal por lobo com bifurcações na transição da fauce.
    const setor=i%(k/5),dist=Math.min(setor,k/5-setor);
    const nervo=dist===0||(perto&&j>=4&&j<=7&&dist===j-4);
    const c=nervo&&u<.9?veia:u<=.56?fauce:purpura;
    m.v(pos,eixo,2+u,4+i/k,c,3,.21,fase,.61+.39*u);
  }
  m.grade(q,n,k);m.orientar(q,n,k,.94);
}

export function canteiroNativo(t,perto=false,compactar=false){
  const laminas=[],m=new Malha(),n=perto?8:t===23?2:3;
  function ramo(a,b,r,c){
    m.tubo([a,b],[r,r*.72],perto?5:r<.004?2:3,{tipo:3,c,f0:.08,f1:.18,ao0:.64});
  }
  // Lâmina em calha, com curvatura longitudinal e torção na ponta.
  function folha(p,a,L,w,h,arco,c,forma='normal',fim=null){
    const q=m.p.length/3,d=radial(a),lat=radial(a+PI/2);
    const beg=forma==='begonia',fita=forma==='fita',fase=.5+.5*sin(a*7);
    const linhas=beg&&perto?16:n,col=perto?4:2;
    for(let j=0;j<=linhas;j++){
      const u=j/linhas,b=sin(PI*u),centro=p.clone().addScaledVector(d,L*u);
      centro.y+=h*u+arco*b;
      const largura=w*(fita?(.58+.42*sin(u*2.5))*(1-.96*u**7):.035+b**.7);
      for(let i=0;i<=col;i++){
        const v=2*i/col-1,l=Math.abs(v);
        const r=largura*v*(beg?(1+.28*v)*(1.18-.42*u)*(perto&&j%2?.91:1):1);
        const pt=centro.clone().addScaledVector(lat,r);
        if(beg)pt.addScaledVector(d,-Math.abs(r)*.25);
        if(forma==='bractea')pt.addScaledVector(d,(.014-.012*l*l)*b);
        pt.y+=w*(.31*l*l+.23*v*u*sin(a)+.05*sin(9*u+a)*l);
        const color=fim&&u>.67?fim:c;
        const ganho=(1-.13*l+.08*fase)*(i===col/2?1.15:1);
        m.v(pt,V(0,1,0),2+u,.5+.5*v,color.map(k=>k*ganho),3,.12+.35*u,fase,.54+.45*u);
      }
    }
    // As rosetas usam a mesma função para as brácteas. Apenas as 18
    // folhas basais recebem fotografia. Flores pequenas têm outra faixa.
    if(perto&&(t===26||t===27?laminas.length<18:t===23||L>=.05))laminas.push([q,m.p.length/3]);
    m.orientar(q,linhas,col,1);
    if(perto||!compactar){
      m.grade(q,linhas,col);
      return;
    }
    // Na malha intermediária cada linha tem borda, nervura e borda.
    // Convergir na nervura onde a largura cai a ~3%. Manter a grade
    // original para calcular normais, limites e molas idênticos ao atlas.
    const ponta=q+3*linhas;
    if(!fita)m.i.push(q+1,q+4,q+3, q+1,q+5,q+4);
    // As fitas nascem largas. Preservar a primeira faixa inteira.
    m.grade(fita?q:q+3,linhas-(fita?1:2),2);
    m.i.push(ponta-3,ponta-2,ponta+1, ponta-2,ponta-1,ponta+1);
  }
  if(t===21){
    for(let j=0;j<4;j++){
      m.galho();
      const a=j*2.4,p=V();
      for(let k=1;k<=12;k++){
        const u=k/12,q=radial(a).multiplyScalar(.22*u);
        q.y=u*(1.38-j*.14);
        ramo(p,q,.013,haste);
        if(k>2)folha(q,a+k*1.25,.29-.06*u,.068,.18-.14*(1-u),.089,k%2?verde:cor(0x427434));
        p.copy(q);
      }
      const topo=p.clone().add(V(0,.084,0));
      ramo(p,topo,.009,verde);
      for(let k=0;k<14;k++){
        const base=p.clone().add(V(0,.0064*k,0));
        folha(base,a+k*2.4,.012,.021,.041,.003,k%3?verde:lima,'bractea');
      }
      florCostus(m,topo,a,perto);
    }
  }else if(t===23){
    const R=rng(t*321);
    for(let j=0;j<(perto?9:7);j++){
      m.galho();
      const a=j*2.4,f=R(),d=radial(a),p=V(),L=.16+.19*f,h=.21+.14*R();
      for(let i=1;i<=5;i++){
        const u=i/5,q=d.clone().multiplyScalar(L*(1-(1-u)**2));
        q.y=h*u**1.45;
        ramo(p,q,.0027,verde);
        if(i<5)for(const s of perto?[-1,1]:[i%2?1:-1])
          folha(q,a+s*1.22,.054-.004*i,.012,.012,.0075,verde);
        p.copy(q);
      }
      petunia(m,p,a,f,perto);
    }
  }else if(t===22){
    florada(t,m,perto,folha,ramo);
  }else if(t===25){
    for(let k=0;k<3;k++){
      m.galho();
      const a=k*2.4,pe=radial(a).multiplyScalar(.09);
      pe.y=.39-.053*k;ramo(V(),pe,.005,vinho);
      for(let j=0;j<6;j++){
        const ang=a+j*2.55,p=pe.clone().multiplyScalar(.21+j*.127);
        const base=p.clone().addScaledVector(radial(ang),.046);base.y+=.021;
        ramo(p,base,.002,vinho);
        folha(base,ang,.068,.0095,.009,.008,j===5?lima:verde,'begonia');
      }
      for(let i=0;i<3;i++){
        const f=pe.clone().addScaledVector(radial(i*2.09),.028);f.y+=.03+i*.008;
        ramo(pe,f,.0015,vinho);
        for(let j=0;j<4;j++)folha(f,a+j*PI/2,.018,j%2?.006:.014,.01,.004,branco);
        ramo(f,f.clone().add(V(.002,.013,0)),.005,ouro);
      }
    }
  }else if(t===26||t===27){
    const grande=t===26,R=grande?.39:.155;
    for(let j=0;j<18;j++){
      m.galho();
      const u=j/18,a=j*2.4;
      folha(V(),a,R*(1-.66*u*u),R*.083,R*(.16+.59*u+.09*sin(a)),R*(.32-.22*u),j%3?verde:lima,'fita');
    }
    m.galho();
    if(grande){
      const p=V(0,.17,0);ramo(V(),p,.011,haste);
      for(let i=0;i<12;i++){
        const a=i*2.4;
        folha(p,a,.09-i*.004,.025,.046+i*.003,.012,i<6?verde:carmim,'fita',carmim);
        const f=p.clone().addScaledVector(radial(a),.024);
        ramo(f,f.clone().add(V(0,.074+.009*sin(a),0)),.006,branco);
      }
    }else{
      ramo(V(),V(0,.267,0),.003,haste);
      for(let i=0;i<10;i++){
        const a=i%2?PI:0,p=V(0,.148+i*.011,0);
        folha(p,a,.052-i*.002,.016,.048,-.006,laranja,'fita',ouro);
        if(i===2||i===5)ramo(p,p.clone().add(V(.063*cos(a),.061,0)),.004,ouro);
      }
    }
  }else if(t===28){
    // Juçara jovem com folhas pinadas, sem o estipe alto do exemplar adulto.
    for(let j=0;j<7;j++){
      m.galho();
      const a=j*2.4,d=radial(a),h=.55+.15*j,L=1.02-j*.11;
      const ponto=u=>d.clone().multiplyScalar(L*u).add(V(0,h*u+.37*sin(PI*u),0));
      for(let i=0;i<8;i++){
        const p=ponto(i/8);ramo(p,ponto((i+1)/8),.014-i*.001,haste);
        if(i)for(const s of [-1,1])folha(p,a+s*1.23,.28-.019*i,.033,.1-.028*i,.054,j<5?verde:lima,'fita');
      }
    }
  }else if(t===29){
    // Araçazeiro conduzido como sebe, em ramos com folhas opostas.
    for(let i=0;i<10;i++){
      m.galho();
      const a=i*2.4,b=radial(a).multiplyScalar(.54-i*.041);b.y=.58+i*.064;
      ramo(V(),b,.017,cor(0x8b653f));
      for(let j=0;j<7;j++)for(const s of [-1,1]){
        const p=b.clone().multiplyScalar(.32+.113*j);
        folha(p,a+s*1.19+j*1.57,.16,.059,.083,.035,j===6?lima:verde);
      }
    }
  }else throw Error('Canteiro desconhecido '+t);
  const g=finalizarModelo(m);
  if(perto&&t<=27){
    const uv=g.attributes.uv,foto=new Float32BufferAttribute(new Float32Array(uv.count*2).fill(-1),2);
    for(const [a,b] of laminas)for(let i=a;i<b;i++)foto.setXY(i,uv.getX(i)-2,uv.getY(i));
    g.setAttribute('uvFoto',foto);
  }
  return g;
}
