// Versões para o passeio e para a lupa. Cores e portes de jardim são
// interpretações artísticas. Os números de coleta ficam em botanica.js.
import {V,cor} from './modelos.js';
import {rng} from './folhas.js';
const {sin,cos,PI}=Math;
const radial=a=>V(cos(a),0,sin(a));
const rosa=cor(0xc349ae),vinho=cor(0x501453),creme=cor(0xfffbe6),verde=cor(0x5b8235);
const talo=cor(0x759441),ouro=cor(0xffce29),nervo=cor(0xa74b23);

// Tubo contínuo, com nervuras que irradiam da garganta até os cinco lobos.
function corola(m,p,a,fase,perto,branca=false){
  const eixo=radial(a).multiplyScalar(branca?.74:.4+fase*.5);
  eixo.y=1;eixo.normalize();
  const lado=radial(a+PI/2),frente=V().crossVectors(lado,eixo);
  const q=m.p.length/3,n=perto?9:2,k=perto?35:10;
  const L=branca?.065:.031+.006*fase;
  for(let j=0;j<=n;j++)for(let i=0;i<=k;i++){
    const u=j/n,b=i*2*PI/k,lobo=cos(5*b);
    const r=L*(.096+.19*u+.72*u**3)*(1+.105*lobo*u);
    const h=L*((branca?1.28:.67)*(1-(1-u)**2)+.08*u*sin(b*5+fase)+.042*u*sin(13*b));
    const pos=p.clone().addScaledVector(eixo,h).addScaledVector(lado,r*cos(b)).addScaledVector(frente,r*sin(b));
    const nervura=perto?.14*(1-u)*cos(10*b+sin(9*u)*.9):0;
    const c=branca?creme:rosa.map((x,l)=>vinho[l]+(x-vinho[l])*u*(.93+.15*lobo+.17*fase+nervura));
    m.v(pos,eixo,2+u,4+i/k,c,3,.21,fase,.61+.39*u);
  }
  m.grade(q,n,k);m.orientar(q,n,k,.94);
}
export function florada(t,m,perto,folha,ramo){
  const R=rng(t*321);
  if(t===22){
    // Sisyrinchium. Leques basais e escapos acima das pontas das folhas.
    for(let i=0;i<5;i++){
      m.galho();
      const a=i*2.4,p=radial(a).multiplyScalar(.095);
      for(let j=-3;j<=3;j+=perto?1:2){
        const idade=Math.abs(j)/3;
        const az=a+(j<0?PI:0)+.55*(R()-.5);
        folha(p,az,.05+.32*idade,.009+.006*R(),.71-.32*idade+.11*R(),.02+.14*idade,j%2?verde:talo,'fita');
      }
      if(i>1)continue;
      const top=p.clone().add(V(.09*cos(a),.77+.1*R(),.09*sin(a)));
      ramo(p,top,.003,talo);
      for(let j=0;j<3;j++){
        const base=top.clone().lerp(p,j*.103);
        folha(base,a+j*PI,.026,.004,.051,.007,verde,'fita');
        if(j===1||(!perto&&(j||i)))continue;
        for(let k=0;k<6;k++)folha(base,k*PI/3,.015,.003,.008,.002,ouro);
        ramo(base,base.clone().add(V(0,.006,0)),.002,nervo);
      }
    }
  }else if(t===23){
    // Petúnia com ramos abertos e folhas menores junto às flores.
    for(let j=0;j<(perto?9:7);j++){
      m.galho();
      const a=j*2.4,f=R(),d=radial(a),p=V(),L=.16+.19*f,h=.21+.14*R();
      for(let i=1;i<=5;i++){
        const u=i/5,q=d.clone().multiplyScalar(L*(1-(1-u)**2));
        q.y=h*u**1.45;
        ramo(p,q,.0027,verde);
        if(i<5)for(const s of perto?[-1,1]:[i%2?1:-1])folha(q,a+s*1.22,.108-.008*i,.024,.024,.015,verde);
        p.copy(q);
      }
      corola(m,p,a,f,perto);
    }
  }else{
    // Costus arabicus. Folhas em espiral e inflorescência terminal verde.
    for(let j=0;j<4;j++){
      m.galho();
      const a=j*2.4,p=V();
      for(let k=1;k<=12;k++){
        const u=k/12,q=radial(a).multiplyScalar(.22*u);
        q.y=u*(1.38-j*.14);
        ramo(p,q,.013,talo);
        if(k>2)folha(q,a+k*1.25,.29-.06*u,.068,.18-.14*(1-u),.089,k%2?verde:cor(0x427434));
        p.copy(q);
      }
      for(let k=0;k<15;k++){
        const q=p.clone();q.y+=.006*k;
        folha(q,k*2.4,.028,.019,.041,.006,verde);
      }
      const base=p.clone().add(V(0,.073,0));
      corola(m,base,a,R(),perto,true);
    }
  }
}
