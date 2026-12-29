import {ramoComposto} from './compostas.js';
import {roseta,brotacaoRegional,ramoCopa,embaubaReal} from './laminas.js';
// Modelos de mata com medidas em metros.
// Os perfis representam formas e estágios de crescimento, não medições botânicas.
import {Malha,folhosa,V,cor,epifita,epifitas,aroeira,pitanga,araca,jucara,finalizarModelo,modelo} from './modelos.js';
import {rng} from './textura.js';
import embauba from './embauba.json' with {type:'json'};
import jeriva from './jeriva.json' with {type:'json'};
import ipe from './ipeMata.json' with {type:'json'};

const {sin,cos,hypot,min,max,PI}=Math;
const cima=V(0,1,0);
// Altura, largura e exposição ao vento dominante. A mesma idade acompanha
// todos os níveis de detalhe, inclusive galhos secos e clareiras na copa.
const idades=[
  {h:1,w:1,desvio:.14},
  {h:.85,w:.75,desvio:.08},
  {h:.98,w:.95,desvio:.64},
  {h:1.07,w:1.13,desvio:.2},
  {h:.97,w:1.1,desvio:.39},
];
// H, raio horizontal e vertical da copa, centro, raio basal, inserção dos
// ramos inferior/superior, ramos primários, tamanho do cartão, casca e atlas.
const formas={
  0: [11,5.9,4.3,6.7,.27,2.4,7.5,12,1.04,0x978d78,0,15], // figueira
  1: [9,4.7,3.2,5.3,.24,2.9,7.6,16,1,0x94877a,1,1],
  3: [8,4.1,3.2,5.1,.17,1.8,5.6,9,.85,0xa39a8c,4,3],
  25:[15,4.7,5.2,9.8,.28,4.9,12,13,1.1,0x897661,4,0], // guanandi
  26:[9,5.6,3,6,.21,2.6,6.6,12,1.04,0x8d8774,15,0], // ingá
  27:[13,5.3,4.4,8.6,.24,3.4,9.2,11,1.17,0x99816c,0,2], // copiúva
  28:[14,4.6,4.2,9.8,.25,5.3,11.2,9,1.06,0x908576,4,15], // tanheiro
  29:[9,3.7,3.2,5.8,.16,2.1,6,10,.87,0x918679,4,3], // jacatirão
  30:[18,6.7,3.1,14.9,.31,9.8,15.6,9,1.42,0xc2b69d,15,2], // guapuruvu
  31:[16,4.8,5.8,10.2,.29,4.8,12.8,13,1.2,0x8a7563,0,4], // licurana
};

// Sapopemas de figueira, guapuruvu e licurana. As dimensões são artísticas.
// Cada seção transversal liga a crista arredondada a duas saias enterradas.
// A primeira seção nasce dentro do fuste e a última mergulha por inteiro.
function sapopemas(M,tr,rt,tom,tipo,v,sem){
  const R=rng(sem+7117),fase=2*PI*R(),n=(tipo===0?5:3)+(R()>.5?1:0);
  const porte=(v>=3?1:.8)*(tipo===0?1.15:tipo===31?.83:1);
  const casca=cor(tom);
  for(let k=0;k<n;k++){
    const a=fase+(k+.46*R())*2*PI/n,dx=cos(a),dz=sin(a);
    const L=rt*(3.6+1.25*R())*porte,h=rt*(4.2+2.2*R())*porte;
    const curvatura=(R()-.5)*L*.32,w=rt*(.33+.19*R());
    const inicio=M.p.length/3,linhas=[];
    // Distância radial, altura da crista e meia largura. A saia alcança
    // declives de até 1:1 no referencial local, mesmo sob a ponta da raiz.
    for(const [u,y,b] of [[0,h,1],[.21,h*.66,.97],[.5,h*.29,.74],[.81,.12,.45],[1,-L-.23,.18]]){
      const j=max(0,tr.findIndex(p=>p.y>=y)-1);
      const eixo=tr[j].clone().lerp(tr[j+1],max(0,min(1,(y-tr[j].y)/(tr[j+1].y-tr[j].y))));
      const d=rt*.32*(1-u)+L*u,lateral=curvatura*sin(u*PI),r=w*b;
      const x=eixo.x+dx*d-dz*lateral,z=eixo.z+dz*d+dx*lateral;
      const fundo=-hypot(x,z)-r-.35;
      linhas.push([[-r,fundo],[-r*.62,y-.83*r],[0,y],[r*.62,y-.83*r],[r,fundo]]
        .map(([lado,altura])=>V(x-dz*lado,altura,z+dx*lado)));
    }
    let arco=0;
    for(let j=0;j<5;j++)for(let a=0;a<5;a++){
      const p=linhas[j][a],t=V().subVectors(linhas[j][min(4,a+1)],linhas[j][max(0,a-1)]);
      const f=V().subVectors(linhas[min(4,j+1)][a],linhas[max(0,j-1)][a]);
      // Grão ao longo da raiz. Acumular o arco da crista, sem
      // esticar a textura até os vértices enterrados das saias.
      const anterior=linhas[j-1];
      if(a===0&&anterior)arco+=linhas[j][2].distanceTo(anterior[2]);
      const lateral=Math.sign(a-2)*p.distanceTo(linhas[j][2]);
      M.v(p,t.cross(f),lateral,arco,casca,1,0,0,a===2?.88:a===0||a===4?.39:.69);
    }
    M.grade(inicio,4,4);
  }
}

// Referências de projeto, TreeGen Studio src/hanging/grow.js e climb.js.
// Aqui a ancoragem usa os eixos dos ramos gerados, sem busca em superfície.
// As raízes nuas e um cipó com folhas compartilham o material da árvore.
function pendentes(M,ramos,sem,v){
  const R=rng(sem+4131),grupos=[];
  for(const {pontos,raios,fase} of ramos){
    // Um nó real no primeiro terço do galho, acima da faixa de passagem.
    const k=1,p=pontos[k],r=hypot(p.x,p.z);
    if(p.y<5.05||r<.52||r>1.55)continue;
    if(grupos.some(g=>g.p.distanceToSquared(p)<1.05))continue;
    grupos.push({p,fase,raio:raios[k],flex:.12+.38*k/(pontos.length-1)});
    if(grupos.length===2)break;
  }
  const inicio=M.p.length/3;
  for(const [j,{p,fase,raio,flex}] of grupos.entries()){
    const giro=2*PI*R(),longo=min(p.y-3.95,1.6+R()*.94);
    const fios=v>=3&&j===0?3:2;
    for(let i=0;i<fios;i++){
      const folhas=i===0&&j===0,L=longo*(i===0?1:.48+.4*R());
      const ang=giro+i*2.4,largura=.054+.09*R(),curva=R()*PI;
      const trilha=[],espessura=[],r=folhas?.018:.012+R()*.009;
      for(let k=0;k<=6;k++){
        const t=k/6,a=ang+.65*sin(4*t+curva);
        const d=raio*.33+largura*(1-Math.exp(-6*t))*(1-.38*t);
        const q=V(p.x+d*cos(a)+.07*t*sin(giro),p.y-L*t,p.z+d*sin(a)+.07*t*cos(giro));
        trilha.push(q);espessura.push(r*(1-.76*t));
        if(!folhas||!k||k===6)continue;
        const lado=ang+k*2.65,u=.16+.12*R();
        // O pecíolo e a lâmina têm a flexão do nó de origem.
        const dir=V(cos(lado),-.18-R()*.3,sin(lado)).normalize();
        const n=V().crossVectors(dir,V(-sin(lado),0,cos(lado))).negate();
        M.cartao(q,dir,n,u*.63,u,4,{dobra:.19,flex:(flex+(.44-flex)*t)/.6,
          fase,ao:.59+.18*t,c:[.69+.2*t,.83+.19*t,.56+.14*t]});
      }
      M.tubo(trilha,espessura,3,{tipo:1,c:cor(folhas?0x675d42:0x867159),
        f0:flex,f1:.44,fase,ao0:.43,ao1:.8});
    }
  }
  if(grupos.length)M.pendentes={inicio,grupos:grupos.length};
}

// Fruto fechado, com polos compartilhados. Na pitanga os meridianos
// alternam entre a crista e o sulco de cada um dos oito gomos.
function baga(M,p,r,lados,aneis,c,fase,ao,gomos=false,flex=.79){
  const vertice=(n,tom)=>M.v(p.clone().addScaledVector(n,r),n,0,0,tom,3,flex,fase,ao);
  const topo=vertice(cima,c),fundo=vertice(V(0,-1,0),c);
  for(let j=0;j<aneis;j++){
    const y=aneis===1?0:j?-.47:.47;
    for(let k=0;k<lados;k++){
      const a=2*PI*k/lados+fase,sulco=gomos&&k%2;
      const w=(aneis===1?1:.88)*(sulco?.77:1);
      vertice(V(w*cos(a),y,w*sin(a)),sulco?c.map(x=>x*.68):c);
      const a0=topo+2+j*lados+k,b=topo+2+j*lados+(k+1)%lados;
      if(!j)M.i.push(topo,b,a0);
      else M.i.push(a0-lados,b-lados,a0,b-lados,b,a0);
      if(j===aneis-1)M.i.push(fundo,a0,b);
    }
  }
}

function panicula(M,p,fase,ao){
  const flex=M.relevo?.individual ? .62 : .74;
  const haste={tipo:3,c:cor(0x877333),f0:flex,f1:flex,fase,ao0:ao,ao1:ao};
  const fim=p.clone().addScaledVector(cima,-.088);
  M.tubo([p,fim],[.002,.001],2,haste);
  for(let j=0;j<8;j++){
    const a=fase*30+j*2.4,base=p.clone().lerp(fim,(j+1)/8);
    const fruto=j===7?fim:base.clone().add(V(.019*cos(a),-.013,.019*sin(a)));
    if(j!==7)M.tubo([base,fruto],[.001,.0007],2,haste);
    baga(M,fruto,.0065,4,1,cor(j%3?0xd52a20:0x992016),fase,ao,false,flex);
  }
}

function florJacatirao(M,p,n,fase,ao){
  const idade=(fase*7+Math.abs(p.x+p.z*2))%1;
  const x=V().crossVectors(n,Math.abs(n.y)>.95?V(1,0,0):cima).normalize();
  const y=V().crossVectors(n,x),tom=cor(idade<.43?0xfffcf5:idade<.68?0xeabff1:0xbc78dc);
  const v=(pos,c)=>M.v(pos,n,0,0,c,3,.9,fase,ao);
  const centro=v(p,cor(0xffcf68));
  for(let j=0;j<20;j++){
    const a=j*PI/10+fase*6,r=[.012,.032,.037,.032][j%4];
    v(p.clone().addScaledVector(x,r*cos(a)).addScaledVector(y,r*sin(a)).addScaledVector(n,.009),tom);
    M.i.push(centro,centro+1+j,centro+1+(j+1)%20);
  }
  const ouro=cor(0xffb931),miolo=v(p.clone().addScaledVector(n,.013),ouro);
  for(let j=0;j<4;j++){
    const a=j*PI/2;
    v(p.clone().addScaledVector(x,.005*cos(a)).addScaledVector(y,.005*sin(a)).addScaledVector(n,.003),ouro);
    M.i.push(miolo,miolo+1+j,miolo+1+(j+1)%4);
  }
}

function figo(M,p,n,fase,ao){
  baga(M,p.clone().addScaledVector(cima,-.009),.01,6,2,cor(fase<.5?0xa6ab47:0xb56e44),fase,ao,false,.9);
}

import {regionais} from './regionais.js';
const perfisRegionais=new Map(regionais.map(r=>[r.perfilMata,r]));
function copaRegional(i,det,v,sem,relevo){
  const {H,a,b,rt,nP,casca}=perfisRegionais.get(i);
  const idade=idades[v],hc=(H-b)*idade.h,andares=i===36?4:0;
  const R=rng(sem+311);
  const q={
    sem,relevo:relevo?{...relevo,interior:null}:false,ramoEspecial:brotacaoRegional,
    regional:true,tipoFolha:i,H:H*idade.h,a:a*idade.w,b:b*idade.h,hc,rt,casca,
    h0:hc-b*(andares?.7:.58),h1:hc+b*(andares?.8:.42),guia:andares?.94:.59,
    nP,nS:6,nT:5,nc:2,ncB:2,escB:1.4,cel:0,cel2:4,p2:.25,andares,
    tam:.41+a*.19,raiz:1,torto:(.45+R()*.65)*a/5,dx:idade.desvio+(R()-.5)*a*.45,dz:(R()-.5)*a*.32
  };
  // Rosetas presas ao raio real do tronco. Não avançar o gerador do
  // esqueleto ao detalhar a casca, para preservar as transições de LOD.
  if(!det)q.noTronco=(M,tr,raios)=>{
    const r=rng(sem+919),andar=2+Math.floor(r()*2);
    const az=1.25+(r()-.5)*1.25;
    for(let k=0;k<(v===1?1:2);k++){
      const j=andar+(k===2?2:0),a=az+(k===1?.85:k===2?2.8:0),t=k===1?.31:.08;
      const raio=raios[j]*(1-t)+raios[j+1]*t;
      const p=tr[j].clone().lerp(tr[j+1],t).addScaledVector(V(cos(a),0,sin(a)),raio*.995);
      // Raízes curtas ligam a bainha à casca mesmo nos sulcos do fuste.
      const fora=V(cos(a),0,sin(a)),lado=V(-sin(a),0,cos(a));
      for(let z=0;z<9;z++){
        const dx=(z-4)*.015,queda=.07+.085*r();
        const caminho=[0,.28,.63,1].map(u=>p.clone()
          .addScaledVector(lado,dx*u+.009*sin(u*9+z))
          .addScaledVector(fora,.023*(1-u)-raio*.22*u*u)
          .addScaledVector(cima,-queda*u));
        M.tubo(caminho,[.006,.004,.002,.001],3,{tipo:3,c:cor(z%2?0x886744:0x614e35),ao0:.42,ao1:.74});
      }
      roseta(M,p,a,(k===1?.54:1)*(.73+rt*1.1)*(.84+.3*r()),k===0&&v!==1&&i%3!==0,true);
    }
  };
  // Raízes adventícias partem da face inferior de ramos de Coussapoa.
  if(i===45&&!det)q.noRamo=(pontos,raios,fase)=>{
    if(fase>.48)return;
    const p=pontos[2],x=p.x+.2*R(),z=p.z-.16*R();
    Mraizes.push([p,V(x,p.y*.68,z),V(x-.09,p.y*.3,z),V(x,-.1,z+.12)]);
  };
  const Mraizes=[];
  const M=folhosa(det,q);
  for(const linha of Mraizes)M.tubo(linha,[.052,.029,.033,.066],6,{c:cor(casca)});
  return M;
}

function copa(i,det,v,sem,natural,studio,relevo){
  const [H,a,b,hc,rt,h0,h1,nP,tam,casca,cel,cel2]=formas[i];
  const R=rng(sem+71),aberta=i===28||i===30,idade=idades[v];
  const q={
    H,a:a*idade.w,b:b*idade.h,hc:hc*idade.h,h0:h0*idade.h,h1:h1*idade.h,
    tipoFolha:i,ramoEspecial:i===26||i===30?ramoComposto:ramoCopa,
    relevo,studio,sem,rt,casca,cel,cel2,folhasInternasPlanas:true,p2:i===29?.13:i===3?.38:.27,
    nP:i===1?nP:nP+(v===1?-1:v===3?1:0),nS:aberta?5:6,nT:aberta?4:6,
    nc:aberta?3:4,ncB:aberta?1:2,escB:aberta?1.56:1.37,
    tam:tam*(.8+.2*idade.w),torto:.1+R()*.32,dx:idade.desvio+.24*R(),dz:.3-R()*.6,
    guia:i===25||i===31?.65:.35,el0:i===26||i===30?-.18:-.46,
    pende:i===26?.18:.04,raiz:1,brom:v===1?0:.12,
    andares:i===1?4:0,roseta:i===1,am:i===26?.11:.07
  };
  // Seis gravetos em fita liberam 24 triângulos por extremidade.
  if(!det&&(i===0||i===29))q.naPonta=i===0?figo:florJacatirao;
  // As quatro folhas do modelo de inspeção deixam espaço para uma flor por ramo.
  q.florada=i===29&&relevo?.individual&&!relevo.praca;
  if(v>=3)q.noTronco=(M,tr,raio)=>{
    if(v===4){
      const ang=sem*.14,dir=V(cos(ang),.45,sin(ang)),p=tr[4],
        meio=p.clone().addScaledVector(dir,rt*3),fim=meio.clone().addScaledVector(dir,rt*2);
      fim.y+=rt;
      M.tubo([p,meio,fim],[rt*.36,rt*.21,rt*.12],det?3:6,{c:cor(0x978468),f0:.12,f1:.18,ao0:.51,ao1:.72});
    }
    if(det)return;
    // Interpolar o raio e o eixo reais da casca para apoiar cada volta do cipó.
    const pontos=[tr[7]],raios=[.019],fase=R();
    for(let k=1;k<18;k++){
      const t=k/18,a=fase*6+t*8,u=7-5*t,j=Math.floor(u);
      const p=tr[j].clone().lerp(tr[j+1],u-j),r=raio[j]+(raio[j+1]-raio[j])*(u-j);
      p.x+=cos(a)*r;p.z+=sin(a)*r;
      pontos.push(p);raios.push(.019-.01*t);
      if(k%2===1)M.fita(p,V(cos(a),.4,sin(a)),.26,.12,{queda:1.8,seg:3,
        c0:cor(0x314521),c1:cor(0x729047),fase,flex:.18,perfil:u=>.08+sin(PI*u)});
    }
    M.tubo(pontos,raios,3,{tipo:3,c:cor(0x716246),ao0:.5,ao1:.72});
  };
  const bases=natural&&!det&&v!==1&&(i===0||i===31||i===30&&v>=3);
  const ramos=studio&&!det&&i===0&&v!==1?[]:null;
  if(!bases&&!ramos)return folhosa(det,q);
  if(ramos)q.noRamo=(pontos,raios,fase)=>ramos.push({pontos,raios,fase});
  // Separar a nova geometria da sequência aleatória que determina a copa.
  const anterior=q.noTronco;
  let eixo;
  q.noTronco=(M,tr,raio)=>{eixo=tr;anterior?.(M,tr,raio);};
  const M=folhosa(det,q);
  if(bases)sapopemas(M,eixo,rt,casca,i,v,sem);
  if(ramos)pendentes(M,ramos,sem,v);
  return M;
}

// Transformação contínua do esqueleto TreeGen. Deformar também os pontos
// de inserção, antes de triangular, preserva o encaixe das bifurcações.
function arquitetura(eixos,v,sem){
  const {h,w,desvio}=idades[v],fase=rng(sem)()*2*PI;
  const altura=eixos[0].at(-2)*.01;
  return (a,j)=>{
    const x=a[j]*.01,y=a[j+1]*.01,z=a[j+2]*.01;
    const t=y/altura,k=min(1,max(0,t*2)),az=Math.atan2(z,x);
    const a1=.21*sin(fase+3*t),l=1+k*(w-1+.11*cos(az*3+fase+t*2));
    return V((x*cos(a1)-z*sin(a1))*l+t*t*desvio,h*y+.09*k*(x*sin(fase)+z*cos(fase)),
      (z*cos(a1)+x*sin(a1))*l+.16*t*sin(t*3+fase));
  };
}

const nativas={
  2:[embauba,0xada895,.98,.19],15:[ipe,0x95816e,.76,.17],
  16:[aroeira,0xa88d7a,.68,.261],17:[pitanga,0xc19c78,.53,.145],18:[araca,0xd2b897,.46,.17]
};
function ramos(i,det,v,sem,relevo){
  const [eixos,tom,tamanho,rt]=nativas[i],M=new Malha(relevo),casca=cor(tom);
  const ponto=arquitetura(eixos,v,sem),R=rng(sem+111);
  let frutos=0;
  // Distribui os brotos por setores externos da copa, em duas alturas.
  // O sorteio uniforme colocava boa parte das lâminas sob a folhagem.
  const setores=new Map();
  if(relevo&&i>=16)for(const a of eixos){
    if(a[0]<3)continue;
    const fim=ponto(a,a.length-3);
    const indice=Math.floor((Math.atan2(fim.z,fim.x)+PI)*10/PI)+(fim.y>ponto(eixos[0],eixos[0].length-3).y*.8?20:0);
    const raio=hypot(fim.x,fim.z);
    if(!setores.has(indice)||raio>setores.get(indice).raio)setores.set(indice,{a,raio});
  }
  const pontas=new Set([...setores.values()].map(s=>s.a));
  let tronco,broto=0;
  for(const a of eixos){
    const nivel=a[0],fim=ponto(a,a.length-3),fase=R();
    if(nivel<3){
      if(nivel===2&&(det===2||det===1&&a[1]<14))continue;
      const raio=nivel?a[1]*.001*(i===15?.67:1):rt;
      const P=[],salto=det===0?1:det===2?5:nivel===1?3:2;
      for(let j=2;j<a.length-3;j+=3*salto)P.push(ponto(a,j));
      P.push(fim);
      if(!nivel){P[0].y=-.2;tronco=P;}
      const lados=[[10,5,3],[6,3,2],[5,2,2]][det][nivel];
      const raios=P.map((_,k)=>raio*(1-(nivel===0&&i===16?.99:.84)*k/(P.length-1))*(k===0&&!nivel?1.45:1));
      M.tubo(P,raios,lados,{c:casca,fase,f0:nivel*.14,f1:.28+nivel*.19,ao0:nivel?.45:.88,ao1:.54});
      continue;
    }
    // Amostragem intercalada: não remover todas as pontas de um mesmo ramo.
    const k=broto++;
    if(det===1&&k%2||det===2&&k%4)continue;
    const base=ponto(a,2),d=fim.clone().sub(base).normalize();
    if(!d.lengthSq())d.copy(cima);
    const luz=min(1,.38+.48*fim.y/tronco.at(-1).y+.08*hypot(fim.x,fim.z));
    const nl=V(fim.x,fim.y-tronco.at(-1).y*.7,fim.z).normalize().addScaledVector(cima,.45);
    const s=tamanho*[1,1.72,2.22][det]*(.87+.26*fase);
    if(i===2){
      // Embaúba, folhas longamente pecioladas abertas em leques nas pontas.
      const p=base.clone().lerp(fim,.9),n=V(.4-fase,1,fase-.5).normalize();
      const u=V(cos(6*fase),0,sin(6*fase));u.addScaledVector(n,-u.dot(n)).normalize();
      if(!det)M.tubo([base,p],[.017,.007],3,{tipo:3,c:cor(0x979578),f0:.54,f1:.74,fase});
      if(relevo?.individual){embaubaReal(M,p,u,n,s,fase,luz);continue;}
      M.cartao(p,u,n,s,s,1,{centro:true,dobra:det?0:.13,nl:n,flex:.83,fase,ao:luz,c:[.82,1.09,1.19]});
      continue;
    }
    if(!det&&i>=16&&fase>.925){
      // Repartir os 16 triângulos por broto entre frutos mais detalhados.
      frutos++;
      // Nos modelos individuais, prender a panícula à base da folha
      // composta e as mirtáceas ao último nó do ramo.
      const no=relevo?.individual&&i!==16?fim.clone().addScaledVector(d,s*.19):fim;
      if(i===16&&frutos%5===0)panicula(M,relevo?.individual?base:fim,fase,luz);
      if(i===17&&frutos%4===0)baga(M,no.clone().addScaledVector(cima,-.016),.018,16,2,cor(0xf0441b),fase,luz,true);
      if(i===18)baga(M,no.clone().addScaledVector(cima,-.021),.023,relevo?.individual?8:4,2,cor(0xeabc44),fase,luz);
    }
    if(relevo?.individual&&i>=16){relevo.interior?.(M,base,fim,fase,luz,i);ramoCopa(M,base,fim,s,fase,luz,i);continue;}
    if(pontas.has(a)){
      const fora=V(fim.x,.4,fim.z).normalize().lerp(d,.21).normalize();
      M.broto(fim,fora,s*.91,fase);
    }
    const centro=base.lerp(fim,.88),l=1.04+.38*fase;
    for(let j=0;j<(det?1:2);j++){
      const n=V(.4-fase,1,fase-.5).addScaledVector(nl,.33);
      if(j)n.crossVectors(d,n);
      n.addScaledVector(d,-d.dot(n)).normalize();
      const cel=i===15&&fase>.08?14:j?15:i===18?4:0;
      // No ipê, orientar a iluminação dos dois planos florais pela
      // superfície de cada um, mantendo a contribuição da copa.
      const luzPlano=i===15&&relevo?nl.clone().addScaledVector(n,n.dot(nl)<0?-.55:.55):nl;
      M.cartao(centro,d,n,s*.92,s,cel,{centro:true,dobra:det||j?0:.1,
        nl:luzPlano,ao:luz,flex:.74,fase,espelha:fase>.5,
        c:i===17&&fase>.93?[l*1.7,l*.74,l*.62]:i===18?[l*1.28,l*1.15,l*.88]:[l*1.08,l,l*.91]});
    }
  }
  if(det===0&&v>=3){
    const k=Math.floor(tronco.length*.37),a=sem*.43;
    epifita(M,epifitas.bromelia,tronco[k].clone().addScaledVector(V(cos(a),0,sin(a)),rt*.65),a,.71);
  }
  return M;
}

// Quatro pinas de cada lado por grupo. O espaçamento curto dentro
// do grupo deixa uma faixa livre da raque antes do grupo seguinte.
function pinasJeriva(M,P,D,lat,W,fase,flex,ao){
  const grupos=M.relevo.praca?10:16,linhas=M.relevo.praca?3:6;
  for(let g=0;g<grupos;g++)for(const lado of [-1,1])for(let k=0;k<4;k++){
    const f=(fase*17+.618034*(g*8+k*2+(lado+1)/2))%1;
    const t=.075+.92*(g+.12*k+.06*f+(lado+1)*.065)/grupos;
    const u=t*(P.length-1),j=Math.floor(u),p=P[j].clone().lerp(P[j+1],u-j);
    const eixo=D[j].clone().lerp(D[j+1],u-j).normalize();
    const transversal=lat.clone().addScaledVector(eixo,-lat.dot(eixo)).normalize();
    const normal=V().crossVectors(transversal,eixo);
    if(normal.y<0)normal.negate();
    const a=[.83,-.34,.41,.02][k]+.35*(f-.5)+.16*sin(g*2.4+fase*6);
    const dir=transversal.multiplyScalar(lado*cos(a)).addScaledVector(normal,sin(a))
      .addScaledVector(eixo,.16+.32*t).normalize();
    const L=W*(1.19+.32*f)*min(1,.33+4*t)*Math.sqrt(1-.91*t);
    const largura=.027+.015*f,q=M.p.length/3,centro=p.clone();
    const borda=V().crossVectors(dir,cima).normalize();
    for(let h=0;h<=linhas;h++){
      const v=h/linhas,w=.5*largura*(.02+sin(PI*v)**.46*(1.29-.58*v));
      if(h){
        const tangente=dir.clone().addScaledVector(cima,-1.65*((h-.5)/linhas)**2).normalize();
        centro.addScaledVector(tangente,L/linhas);
      }
      for(let b=-1;b<=1;b++){
        const pos=centro.clone().addScaledVector(borda,b*w).addScaledVector(cima,.24*Math.abs(b)*w);
        M.v(pos,cima,2+v,.5+.83*b*w/largura,[.13+.06*f,.25+.09*f,.044],3,flex*t+.09*v,f,ao*(.67+.33*v));
      }
    }
    M.grade(q,linhas,2);
  }
}

function palmeira(i,det,v,sem,relevo){
  const M=new Malha(relevo),grande=i===4,eixos=grande?jeriva:jucara;
  // Fuste inclinado na base e recuperando a vertical perto do palmito.
  // Usar a mesma curva para a inserção das frondes em todos os níveis.
  const eixo=arquitetura(eixos,v,sem),H=eixos[0].at(-2)*.01;
  const inclinacao=[.44,.23,.72,.58,.86][v];
  const ponto=(a,j)=>{
    const p=eixo(a,j),t=min(1,max(0,a[j+1]*.01/H));
    p.z+=inclinacao*t*(2-t);
    return p;
  };
  function curva(a){
    const P=[];
    for(let j=2;j<a.length-3;j+=3*[1,2,3][det])P.push(ponto(a,j));
    P.push(ponto(a,a.length-3));return P;
  }
  const tronco=curva(eixos[0]),r=grande?.17:.109;
  tronco[0].y=-.16;
  const topo=tronco.at(-1);
  // Um só perfil acompanha a inclinação do fuste. Na juçara as bainhas
  // formam um palmito longo. No jerivá ficam bases curtas de folhas velhas.
  const altura=grande?.55:1.32;
  const noEixo=h=>{
    let j=tronco.length-1;
    while(j>1&&tronco[j-1].y>topo.y-h)j--;
    const a=tronco[j-1],b=tronco[j];
    return a.clone().lerp(b,(topo.y-h-a.y)/(b.y-a.y));
  };
  const fuste=tronco.filter(p=>p.y<topo.y-altura-.01);
  fuste.push(noEixo(altura));
  M.tubo(fuste,fuste.map((_,k)=>r*(k===0?1.5:1-.2*k/(fuste.length-1))),[12,6,5][det],
    {tipo:2,c:cor(grande?0x938271:0x827663),f1:.25,ao0:.79,ao1:.85});
  const perfil=grande?[.8,.91,.98,1.06,.95,.48]:[.8,.84,.96,.98,.84,.54];
  const tons=grande?[0x867660,0x80654a,0x776044,0x776339,0x777036,0x979241]:
    [0x817560,0x817748,0x80923d,0x6b8736,0x4d6929,0x475528];
  M.tubo(perfil.map((_,k)=>noEixo(altura*[1,.96,.84,.56,.24,0][k])),perfil.map(x=>r*x),
    det?6:12,{tipo:4,c:t=>cor(tons[Math.round(t*5)]),f0:.25,f1:.31,ao0:.85,ao1:.62});
  if(!det&&grande)for(let k=0;k<14;k++){
    const a=k*2.4+sem,h=.24+.044*k,base=noEixo(h);
    const dir=V(cos(a),0,sin(a));
    M.tubo([base.clone().addScaledVector(dir,r*.51),base.clone().addScaledVector(dir,r*.92).addScaledVector(cima,.09),
      base.clone().addScaledVector(dir,r*1.24).addScaledVector(cima,.16+.035*sin(a))],
      [.068,.053,.014],5,{tipo:3,c:cor(k%2?0x745331:0x91734c),f0:.25,f1:.28});
  }
  for(let j=1;j<eixos.length;j++){
    if(det===2&&j%3===0)continue;
    // As frondes inferiores mais antigas amarelam e cedem pelo peso.
    const u=j/(eixos.length-1),velha=max(0,1-3.6*u),seca=velha*velha;
    const P=curva(eixos[j]);
    for(let k=1;k<P.length;k++)P[k].y-=velha*.44*(k/(P.length-1))**2;
    M.frondeCurva(P,{foliolos:grande?pinasJeriva:undefined,W:(grande?.71:.51)*(det===2?1.3:1),angs:det?[.14]:grande?[.68,-.23]:[.32,-.09],
      pend:grande?.82:.55,c:[.76+.42*u+seca,.86+.38*u-.20*seca,.72+.22*u-.36*seca],ao:.6+.4*u,fase:u,
      flex:.72,rr:det?0:.017,torce:grande&&!det?.36:.13,seg2:det?1:2});
  }
  return M;
}

// Escala transversal, deslocamento da parte mais larga para a ponta
// e assimetria das margens. Proporções visuais relativas à lâmina de
// laminas.js, que já distingue as frutíferas, os leques e as pinas.
// As demais espécies já recebem o contorno final no construtor da lâmina.
const contornos={4:[.93,.14,.035],19:[1.03,.18,.035]};

function margens(M,perfil){
  const [largura,deslocamento,assimetria]=perfil;
  const n=M.relevo.praca?3:6,passo=3*(n+1);
  for(let q=0;q+passo<=M.p.length/3;q++){
    // Só lâminas individuais com três vértices por seção. As rosetas
    // usam outra faixa de V e os tubos não têm a nervura em V=.5.
    if(M.a[4*q]!==180||M.u[2*q]!==2||M.u[2*q+3]!==.5||
       M.u[2*(q+passo-1)]!==3)continue;
    const lado=assimetria*sin(M.a[4*q+2]/255*2*PI);
    for(let j=1;j<n;j++){
      const t=j/n,centro=3*(q+3*j+1);
      const escala=largura*(1+deslocamento*(2*t-1));
      for(let d=-1;d<=1;d+=2){
        const fator=escala*(1+d*lado*sin(PI*t));
        for(let k=centro;k<centro+3;k++){
          const borda=k+3*d;
          M.p[borda]=M.p[k]+(M.p[borda]-M.p[k])*fator;
        }
      }
    }
    M.orientar(q,n,2,1);
    q+=passo-1;
  }
}

export function modeloMata(i,det,variante=0,natural=false,studio=false,relevo=false){
  relevo=det===0&&relevo;
  const sem=941+i*139+variante*113;
  const M=perfisRegionais.has(i)?copaRegional(i,det,variante,sem,relevo):formas[i]?copa(i,det,variante,sem,natural,studio,relevo):nativas[i]?ramos(i,det,variante,sem,relevo):
    i===4||i===5||i===19?palmeira(i,det,variante,sem,relevo):null;
  if(!M)return modelo(i,det?1:0,relevo);
  if(relevo?.individual&&contornos[i])margens(M,contornos[i]);
  const g=finalizarModelo(M);
  if(M.pendentes)g.userData.pendentes=M.pendentes;
  return g;
}
