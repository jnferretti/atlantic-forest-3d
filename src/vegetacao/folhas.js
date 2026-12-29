// Atlas de folhas desenhado em canvas: 4x4 células de 512 (ou 1024 na qualidade alta). Cor e alfa separados para não escurecer as bordas nos mips.
// Sem three nem DOM: roda também no trabalhador (folhas_trabalhador.js).
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const hsl=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`;
// Reamostra os mesmos perfis Bézier do atlas. A ondulação se anula na
// base e na ponta. A mesma borda serve ao preenchimento, recorte e contorno.
function margem(L,w,m,forma,sorte){
  const lados=[],N=L>90?30:14;
  for(const sinal of [-1,1]){
    const fase=sorte()*6.28,assimetria=.94+.12*sorte();
    for(let i=0;i<N;i++){
      const u=sinal<0?i/N:1-i/N;
      const ponta=forma===1&&u>.66;
      const t=forma!==1?u:ponta?(u-.66)/.34:u/.66;
      const a=1-t,b=3*a*a*t,d=3*a*t*t,e=t*t*t;
      const x=forma!==1?b*m*.35+d*m*1.5+e:
        ponta?.8*a*a*a+.98*b+d+e:.3*b+.45*d+.8*e;
      const y=forma!==1?1.1*b+1.25*d:
        ponta?.95*a*a*a+.75*b+.2*d:.35*b+1.15*d+.95*e;
      const ondula=assimetria+.032*Math.sin(17*u+fase)+.037*(sorte()-.5);
      lados.push(x*L,sinal*w*y*ondula);
    }
  }
  return lados;
}

// Cor local, sem luz direcional da cena. A meia-sombra e o filete claro
// usam o mesmo traço para manter o relevo visível sem uma linha branca.
function lamina(c,L,w,h,s,l,forma,sorte){
  const grande=w>=18;
  for(let i=0;i<(grande?5:2);i++){
    const x=L*(.15+.73*sorte()),y=w*(sorte()-.5)*1.35,raio=w*(.31+.53*sorte());
    const g=c.createRadialGradient(x,y,0,x,y,raio);
    const tom=i%2?h+8:h-18,valor=l*(i%2?.52:1.63);
    g.addColorStop(0,hsl(tom,s,valor,.32));g.addColorStop(1,hsl(tom,s,valor,0));
    c.fillStyle=g;c.fillRect(x-raio,y-raio,raio*2,raio*2);
  }
  const n=forma===1?9:L>46?7:5;
  const veias=new Path2D();
  for(let i=1;i<n;i++)for(const lado of [-1,1]){
    const u=(i+.28*(sorte()-.5))/n,x=L*u;
    const largura=w*lado*(forma===1?.25+.95*u:Math.sin(Math.PI*u)**.58);
    const dx=L*(.21-.08*u+.04*sorte()),dy=largura*(.86+.24*sorte());
    veias.moveTo(x,0);veias.quadraticCurveTo(x+.31*dx,.57*dy,x+dx,dy);
    // Ponto exato no arco quadrático. As terciárias se abrem para a ponta.
    for(let j=0;j<(grande?2:1);j++){
      const t=.39+j*.28;
      const X=x+dx*t*(.62+.38*t),Y=dy*t*(1.14-.14*t);
      veias.moveTo(X,Y);veias.quadraticCurveTo(X+.24*dx,Y+.07*dy,X+.5*dx,Y+.32*dy);
    }
  }
  c.save();c.translate(0,Math.max(.42,w*.019));
  c.lineWidth=Math.max(.9,w*.046);c.strokeStyle=hsl(h+6,s,l*.33,.34);c.stroke(veias);c.restore();
  c.lineWidth=Math.max(.51,w*.026);c.strokeStyle=hsl(h-11,s*.83,l*1.7,.42);c.stroke(veias);
  c.fillStyle=hsl(h-19,s,l*1.65,.21);
  for(let i=0;i<(grande?21:5);i++){
    const r=.37+sorte()*Math.min(1.2,w*.07);
    c.fillRect(sorte()*L,(sorte()*2-1)*w,r,r);
  }
}
// Lâmina larga de helicônia. Cada trecho entre rasgos tem um vinco próprio.
// Nervuras quase paralelas seguem a direção da ruptura, com bordas ressecadas.
function trechoPaleta(c,sd,W,h,s,l,y,y1,lg){
  const sorte=rng(Math.round(y*3719)+sd*517);
  c.save();c.clip();
  const dobra=c.createLinearGradient(0,y,sd*.08*W,y1-W*.18);
  const centro=.26+.43*sorte();
  dobra.addColorStop(0,hsl(h+7,s,l*.43,.34));
  dobra.addColorStop(centro,hsl(h-9,s,l*1.58,.24));
  dobra.addColorStop(1,hsl(h-16,s,l*.61,.36));
  c.fillStyle=dobra;c.fillRect(-W,y1-W*.21,2*W,y-y1+W*.24);
  for(let i=0;i<8;i++){
    const v=y+sorte()*(y1-y),t=.13+.85*sorte(),x=sd*lg(v)*t;
    const raio=2+13*sorte(),Y=v-W*.18*t;
    const mancha=c.createRadialGradient(x,Y,0,x,Y,raio);
    const tom=i%3?h-21:h+10,valor=i%3?l*1.69:l*.49;
    mancha.addColorStop(0,hsl(tom,s,valor,.32));mancha.addColorStop(1,hsl(tom,s,valor,0));
    c.fillStyle=mancha;c.fillRect(x-raio,Y-raio,2*raio,2*raio);
  }
  for(let v=y;v>y1;v-=3+4*sorte()){
    const ponta=sd*lg(v),dy=W*(.15+.05*sorte()),nervo=new Path2D();
    nervo.moveTo(0,v);nervo.quadraticCurveTo(ponta*.55,v-dy*.33,ponta,v-dy);
    c.strokeStyle=hsl(h+5,s,l*.38,.36);c.lineWidth=1.2+sorte();c.stroke(nervo);
    c.save();c.translate(0,-.84);c.lineWidth=.53+.62*sorte();
    c.strokeStyle=hsl(h-13,s,l*1.75,.28+.24*sorte());c.stroke(nervo);c.restore();
  }
  // Uma faixa estreita de pigmento nas bordas, limitada à área da lâmina.
  c.lineWidth=1.5+2.7*sorte();c.strokeStyle=hsl(39+19*sorte(),52,37,.26+.34*sorte());
  c.stroke();c.restore();
}
/** pixels RGBA do atlas; tela(lado) cria o canvas (da página ou do trabalhador) */
export function desenhaFolhas(C,tela,relevo=false,fotos=null,coleta=null){
  let celula;
  const T=C*4,cv=tela(T);const c=cv.getContext('2d',{willReadFrequently:true}),k=C/512,R=rng(77),r=(a,b)=>a+(b-a)*R();
  const camada=fotos?tela(C).getContext('2d',{willReadFrequently:true}):null;
  c.lineCap='round';c.lineJoin='round';
  // forma: 0 ovada, 1 obovada (larga na ponta), 2 lanceolada
  const folha=(x,y,a,L,W,h,s,l,forma=0,nerv=1)=>{c.save();c.translate(x,y);c.rotate(a);const m=forma===1?.68:forma===2?.38:.42,w=W/2;
    // Fluxo independente por lâmina. Não altera os sorteios de ramos ou flores.
    const detalhe=relevo&&h>=60;
    const sorte=detalhe?rng(Math.imul(Math.round(x*100),7919)^Math.round(y*100)^Math.round(a*1e6)):null;
    const borda=detalhe?margem(L,w,m,forma,sorte):null;
    const cont=()=>{c.beginPath();c.moveTo(0,0);
      if(borda){
        for(let i=2;i<borda.length;i+=2)c.lineTo(borda[i],borda[i+1]);
        c.closePath();return;
      }
      if(forma===1){c.bezierCurveTo(L*.3,-w*.35,L*.45,-w*1.15,L*.8,-w*.95);c.bezierCurveTo(L*.98,-w*.75,L*1.0,-w*.2,L,0);c.bezierCurveTo(L*1.0,w*.2,L*.98,w*.75,L*.8,w*.95);c.bezierCurveTo(L*.45,w*1.15,L*.3,w*.35,0,0);}
      else{c.bezierCurveTo(L*m*.35,-w*1.1,L*m*1.5,-w*1.25,L,0);c.bezierCurveTo(L*m*1.5,w*1.25,L*m*.35,w*1.1,0,0);}c.closePath();};
    cont();const g=c.createLinearGradient(0,-w,0,w);g.addColorStop(0,hsl(h,s,l*1.12));if(detalhe){
      g.addColorStop(.35,hsl(h-3,s,l*1.02));
      g.addColorStop(.475,hsl(h-7,s,l*1.27));
      g.addColorStop(.535,hsl(h+3,s,l*.69));
      g.addColorStop(.74,hsl(h+4,s,l*.92));
    }else{g.addColorStop(.47,hsl(h,s,l*1.03));g.addColorStop(.53,hsl(h+2,s,l*.86));}g.addColorStop(1,hsl(h+2,s,l*.97));c.fillStyle=g;c.fill();
    c.save();c.clip();const g2=c.createLinearGradient(0,0,L,0);g2.addColorStop(0,hsl(h,s,l*.4,.45));g2.addColorStop(.35,hsl(h,s,l,0));g2.addColorStop(1,hsl(h-14,s,l*1.45,.35));c.fillStyle=g2;c.fillRect(0,-W,L,2*W);
    if(detalhe&&coleta)coleta.ramo(celula,x,y,a,L,w,borda);
    if(detalhe&&fotos&&celula===4){
      // Guarda apenas cor. A máscara e a oclusão ficam no desenho original.
      camada.setTransform(k,0,0,k,x*k,y*k);camada.rotate(a);
      camada.save();
      const recorte=new Path2D();recorte.moveTo(0,0);
      for(let i=2;i<borda.length;i+=2)recorte.lineTo(borda[i],borda[i+1]);
      camada.clip(recorte);
      if(Math.sin(x+y)<0)camada.scale(1,-1);
      camada.drawImage(fotos[0],0,-w,L,W);
      camada.restore();
    }
    if(detalhe)lamina(c,L,w,h,s,l,forma,sorte);
    else if(nerv){c.strokeStyle=hsl(h-6,s*.8,l*1.45,.32);c.lineWidth=Math.max(.5,W*.016);const n=forma===1?9:7;for(let i=1;i<n;i++){const X=L*i/n;for(const q of[-1,1]){c.beginPath();c.moveTo(X,0);c.quadraticCurveTo(X+L*.07,q*w*.5,X+L*.17,q*w*1.05);c.stroke();}}}
    c.restore();c.strokeStyle=hsl(h-10,s*.75,Math.min(70,l*1.55),.6);c.lineWidth=Math.max(.7,W*.035);c.beginPath();c.moveTo(-L*.08,0);c.lineTo(L*.95,0);c.stroke();cont();c.strokeStyle=hsl(h,s,l*.45,.3);c.lineWidth=.6;c.stroke();c.restore();};
  const cel=(i,f)=>{celula=i;c.save();c.setTransform(k,0,0,k,(i&3)*C,(i>>2)*C);c.beginPath();c.rect(3,3,(i===8?1024:512)-6,506);c.clip();f();c.restore();};
  const flor=(x,y,t,h,s,l,n=5)=>{const a0=r(0,6);for(let i=0;i<n;i++){const a=a0+i*6.283/n;c.fillStyle=hsl(h+r(-6,6),s,l*r(.85,1.15));c.beginPath();c.ellipse(x+Math.cos(a)*t*.5,y+Math.sin(a)*t*.5,t*.55,t*.38,a,0,7);c.fill();}c.fillStyle=hsl(48,80,62);c.beginPath();c.arc(x,y,t*.16,0,7);c.fill();};
  // sombra assada: escurece só o que já está desenhado na célula, mais no miolo do que nas pontas
  const sombra=(a,cx=256,cy=300,R0=300)=>{c.save();c.globalCompositeOperation='source-atop';const g=c.createRadialGradient(cx,cy,20,cx,cy,R0);g.addColorStop(0,`rgba(7,14,4,${a})`);g.addColorStop(1,`rgba(7,14,4,${a*.35})`);c.fillStyle=g;c.fillRect(0,0,1024,512);c.restore();};
  // ramo: galho central com raminhos e folhas alternadas, de trás (escuro) para a frente (claro)
  const ramo=({h,s,l,L,W,forma=0,n=9,abre=1,alc=150,dv=.16,cam=3})=>{L*=.80;W*=.86;n+=2;
    for(let q=0;q<cam;q++){const f=.66+.40*(q+1)/cam;if(q)sombra(.42);c.strokeStyle=hsl(30,25,20+q*4);
      const raminho=(x,y,a,co,g)=>{let X=x,Y=y;const N=Math.max(3,Math.round(co/(L*.36)));c.lineWidth=g;c.beginPath();c.moveTo(X,Y);const lst=[];for(let i=0;i<N;i++){a+=r(-.13,.13);X+=Math.cos(a)*co/N;Y+=Math.sin(a)*co/N;c.lineTo(X,Y);lst.push([X,Y,a,i]);}c.stroke();
        for(const [u,v,b,i] of lst){for(const sd of i===N-1?[-.55,0,.55]:[-1,1]){if(R()<.06)continue;const cr=r(.75,1.12),am=R()<.05;const ang=b+sd*r(.65,1.15),matiz=am?h-28:h+r(-9,7),sat=am?s*1.1:s+r(-7,7),luz=l*f*(am?1.5:r(1-dv,1+dv));
          // A última camada tem folhas maiores e mais espaçadas. Todos os
          // sorteios anteriores são preservados, inclusive os das outras células.
          const frente=relevo&&q===cam-1&&(celula===0||celula===4||celula===15);
          if(frente&&i%2===0&&i!==N-1)continue;
          const escala=frente?Math.min(1.32,78/L):1;
          folha(u,v,ang,L*cr*escala,W*cr*escala,matiz,sat,luz,forma,L>40);}}};
      for(let i=0;i<n;i++){const t=(i+r(.1,.9))/n,y=495-t*410,sd=i%2?1:-1,an=r(.55,1.2)*abre,co=Math.min(alc*(1-.55*Math.abs(t-.4))*r(.75,1.1),(236-L*r(.8,1.1))/Math.sin(an),(y-L-10)/Math.max(.25,Math.cos(an)));if(co>L*.4)raminho(256+r(-8,8),y,-Math.PI/2+sd*an,co,2.2);}
      c.lineWidth=5;c.beginPath();c.moveTo(256,510);c.quadraticCurveTo(262,300,256,110);c.stroke();raminho(256,L+105,-Math.PI/2,92,2.5);}};
  cel(0,()=>ramo({h:98,s:42,l:25,L:58,W:25,n:8,alc:205,cam:2}));
  cel(1,()=>{ // roseta de sete-copas vista de cima
    for(let q=0;q<3;q++){if(q)sombra(.24,256,256,230);const N=[10,8,6][q],a0=r(0,6);for(let i=0;i<N;i++){const a=a0+i*6.283/N+r(-.2,.2),L=[236,190,130][q]*r(.85,1.03),v=R(),h=v<.02?20:v<.07?56:r(80,96);folha(256,256,a,L,L*.5,h,v<.07?60:46,(v<.02?30:[20,26,33][q])*r(.88,1.12),1);}}});
  cel(2,()=>ramo({h:88,s:45,l:32,L:80,W:18,forma:2,n:7,alc:195,abre:.85,cam:2}));
  cel(4,()=>ramo({h:102,s:36,l:25,L:78,W:30,n:9,alc:205,cam:3}));
  cel(3,()=>{ramo({h:102,s:36,l:25,L:78,W:30,n:9,alc:205,cam:2});for(let i=0;i<34;i++){const a=r(0,6.28),d=Math.sqrt(R());flor(256+Math.cos(a)*d*205,235+Math.sin(a)*d*200,r(20,31),r(276,300),r(48,62),r(38,60));}});
  cel(5,()=>{ramo({h:96,s:48,l:27,L:48,W:22,n:11,alc:215,cam:3});for(let i=0;i<5;i++){const x=r(110,400),y=r(60,330);for(let j=0;j<11;j++)flor(x+r(-22,22),y+r(-17,17),r(8,12),r(2,12),82,r(45,55),4);}});
  cel(6,()=>{ // leque
    const cx=256,cy=330;for(let q=0;q<2;q++)for(let i=0;i<30;i++){const t=i/29,a=-Math.PI/2+(t-.5)*4.75+r(-.03,.03),L=(300-Math.abs(t-.5)*130)*r(.93,1.03)*(q?1:.96),ll=(q?40:28)*r(.88,1.13),h=r(58,72),w=15;
      c.save();c.translate(cx,cy);c.rotate(a);const g=c.createLinearGradient(0,-w,0,w);g.addColorStop(0,hsl(h,48,ll*1.15));g.addColorStop(.48,hsl(h,50,ll));g.addColorStop(.52,hsl(h,48,ll*.68));g.addColorStop(1,hsl(h,48,ll*.95));c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(L*.45,-w);c.quadraticCurveTo(L*.75,-w*.7,L,0);c.quadraticCurveTo(L*.75,w*.7,L*.45,w);c.closePath();c.fill();c.strokeStyle=hsl(50,60,60,.6);c.lineWidth=1.3;c.beginPath();c.moveTo(0,0);c.lineTo(L*.9,0);c.stroke();c.restore();}
    c.strokeStyle=hsl(66,45,38);c.lineWidth=9;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx,512);c.stroke();});
  cel(7,()=>{for(let q=0;q<3;q++)for(let i=0;i<13;i++){if(q&&!i)sombra(.35,256,256,220);const a=r(0,6.28),d=r(20,150);folha(256+Math.cos(a)*d*.5,256+Math.sin(a)*d*.5,a+r(-.4,.4),r(75,110),r(62,84),R()<.55?r(8,24):r(75,95),r(28,42),(18+q*6)*r(.85,1.15),0);}
    for(let i=0;i<9;i++){const a=r(0,6.28),d=r(10,185),x=256+Math.cos(a)*d,y=256+Math.sin(a)*d;for(let j=0;j<6;j++)flor(x+r(-19,19),y+r(-19,19),r(15,21),r(354,366),85,r(42,54),4);}});
  cel(8,()=>{ // meia fronde: raque embaixo, folíolos para cima inclinados para a ponta
    for(let q=0;q<2;q++)for(let i=0;i<52;i++){if(q&&!i)sombra(.35,512,512,700);const x=(i+r(-.35,.35)+q*.5)/52*985+6,L=r(330,500)*(q?1:.94),inc=r(.16,.42),w=r(4.2,6.6),h=r(80,98),l=(q?31:21)*r(.85,1.18),dx=Math.sin(inc)*L*.42;
      coleta?.palma(x,L,dx,w);
      c.beginPath();c.moveTo(x-w*.5,510);c.quadraticCurveTo(x+dx*.35-w,510-L*.5,x+dx,510-L);c.quadraticCurveTo(x+dx*.35+w,510-L*.5,x+w*.5,510);c.closePath();const g=c.createLinearGradient(0,510,0,510-L);g.addColorStop(0,hsl(h-12,44,l*1.12));g.addColorStop(.5,hsl(h,46,l));g.addColorStop(1,hsl(h-16,48,l*1.15));c.fillStyle=g;c.fill();c.strokeStyle=hsl(h-15,40,l*1.6,.55);c.lineWidth=1;c.beginPath();c.moveTo(x,510);c.quadraticCurveTo(x+dx*.35,510-L*.5,x+dx,510-L);c.stroke();}});
  cel(10,()=>{ramo({h:98,s:40,l:29,L:46,W:22,n:8,alc:130,cam:2,abre:.7});for(let i=0;i<6;i++){const x=r(130,382),y=r(35,250);for(let j=0;j<13;j++)flor(x+r(-30,30),y+r(-24,24),r(11,17),r(322,336),72,r(52,64),4);}});
  const paleta=(cx,W,h,s,l,rasgos)=>{const L=500-W*.2;c.save();c.translate(cx,510);for(const sd of[-1,1]){let y=-20;while(y>-L){const hh=rasgos?r(9,85):500,y1=Math.max(-L,y-hh);const lg=v=>W*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(Math.min(1,-v/L),.62))),.62);
          const g=c.createLinearGradient(0,0,sd*W,0),f=r(.86,1.14);g.addColorStop(0,hsl(h-6,s,l*1.25*f));g.addColorStop(.25,hsl(h,s,l*f));g.addColorStop(1,hsl(h+2,s,l*.85*f));c.fillStyle=g;c.beginPath();c.moveTo(0,y);const n=8;for(let i=0;i<=n;i++){const v=y+(y1-y)*i/n;c.lineTo(sd*lg(v)*(rasgos?r(.97,1):1),v-W*.18);}c.lineTo(0,y1);c.closePath();c.fill();
          if(relevo&&rasgos)trechoPaleta(c,sd,W,h,s,l*f,y,y1,lg);
          else{c.strokeStyle=hsl(h-10,s,l*1.4,.32);c.lineWidth=1;for(let v=y;v>y1;v-=7){c.beginPath();c.moveTo(0,v);c.lineTo(sd*lg(v)*.95,v-W*.17);c.stroke();}}y=y1-(rasgos&&R()<.6?r(.8,4):0);}}
      if(relevo&&rasgos){
        const largura=W*.044;
        const g=c.createLinearGradient(-largura,0,largura,0);
        g.addColorStop(0,hsl(h,s,l*.42));g.addColorStop(.35,hsl(h-21,55,56));
        g.addColorStop(.66,hsl(h-14,48,45));g.addColorStop(1,hsl(h,s,l*.6));
        c.fillStyle=g;c.beginPath();c.moveTo(-largura,2);c.lineTo(0,-L*.99);
        c.lineTo(largura,2);c.fill();c.restore();return;
      }
      c.strokeStyle=hsl(h-22,55,58);c.lineWidth=W*.07;c.beginPath();c.moveTo(0,2);c.lineTo(0,-L*.95);c.stroke();c.restore();};
  cel(11,()=>paleta(256,150,92,48,30,true));
  cel(12,()=>{paleta(64,46,66,72,42,false);paleta(192,46,78,62,36,false);paleta(320,46,57,80,50,false);paleta(448,46,90,55,30,false);});
  cel(13,()=>{ // brácteas de helicônia: metade esq.; cacho de coquinhos: metade dir.
    c.strokeStyle=hsl(8,70,40);c.lineWidth=9;c.beginPath();c.moveTo(128,510);c.lineTo(128,60);c.stroke();for(let i=0;i<9;i++){const y=470-i*50,sd=i%2?1:-1,L=118-i*7;c.fillStyle=hsl(8+r(-4,10),88,46);c.beginPath();c.moveTo(128,y+20);c.quadraticCurveTo(128+sd*L*.5,y+16,128+sd*L,y-44);c.quadraticCurveTo(128+sd*L*.3,y-22,128,y-22);c.fill();c.fillStyle=hsl(48,92,54);c.beginPath();c.moveTo(128+sd*L*.4,y-14);c.lineTo(128+sd*L,y-44);c.lineTo(128+sd*L*.5,y-24);c.fill();}
    for(let i=0;i<70;i++){const x0=384,x=384+r(-105,105),y=r(150,500);c.strokeStyle=hsl(36,55,42);c.lineWidth=2.4;c.beginPath();c.moveTo(x0,6);c.quadraticCurveTo(x0+(x-x0)*.7,y*.4,x,y);c.stroke();for(let j=0;j<7;j++){const t=r(.4,1);c.fillStyle=hsl(r(28,42),r(75,90),r(38,54));c.beginPath();c.arc(x0+(x-x0)*(t*.6+t*t*.4),y*t,r(5,8),0,7);c.fill();}}});
  // Finalize as camadas anteriores antes dos traços finos do ipê.
  c.getImageData(0,0,1,1);
  cel(14,()=>{ // cachos do ipê-amarelo na ponta dos raminhos nus
    c.strokeStyle=hsl(32,16,30);const P=[];for(let i=0;i<13;i++){const t=i/12,y=490-t*400,sd=i%2?1:-1,x=256+sd*r(50,175)*(1-.35*Math.abs(t-.45)),Y=y-r(20,80);c.lineWidth=3.4-t*1.6;c.beginPath();c.moveTo(256,y);c.quadraticCurveTo(256+(x-256)*.6,y-8,x,Math.max(50,Y));c.stroke();P.push([x,Math.max(54,Y)]);}c.lineWidth=5;c.beginPath();c.moveTo(256,510);c.quadraticCurveTo(262,300,256,80);c.stroke();P.push([256,70]);
    for(let q=0;q<2;q++)for(const[x,y]of P){for(let j=0;j<13;j++){const a=r(0,6.28),d=Math.sqrt(R())*39,f=q?1:.8;flor(x+Math.cos(a)*d,y+Math.sin(a)*d*.85,r(13,19),r(45,51),96,r(46,56)*f*(1-Math.sin(a)*d*.004));}}});
  cel(15,()=>ramo({h:92,s:40,l:30,L:42,W:19,n:9,alc:205,cam:2}));
  // junta: cor com fundo opaco por célula + alfa original
  const med=[[98,42,20],[80,50,28],[88,45,26],[285,40,36],[102,36,20],[96,48,22],[64,48,30],[60,45,24],[88,45,24],[88,45,24],[60,42,38],[92,48,27],[70,65,36],[25,70,40],[47,92,46],[92,40,24]];
  const d=tela(T);const e=d.getContext('2d',{willReadFrequently:true});med.forEach((m,i)=>{e.fillStyle=hsl(...m);e.fillRect((i&3)*C,(i>>2)*C,C,C);});e.drawImage(cv,0,0);e.drawImage(cv,0,0);
  const A=c.getImageData(0,0,T,T).data,B=e.getImageData(0,0,T,T).data;for(let i=3;i<A.length;i+=4)B[i]=A[i];
  if(fotos){
    // Combina a cor fotografada com a iluminação local sem tocar no alfa.
    const aplicar=(cel,peso)=>{
      const pixels=camada.getImageData(0,0,C,C).data;
      for(let y=0;y<C;y++)for(let x=0;x<C;x++){
        const i=4*(y*C+x),j=4*(((cel>>2)*C+y)*T+(cel&3)*C+x);
        if(!B[j+3]||!pixels[i+3])continue;
        const f=peso*pixels[i+3]/255;
        const luz=Math.min(1.32,.33+B[j+1]/(cel===4?180:165));
        for(let canal=0;canal<3;canal++)
          B[j+canal]+=f*(pixels[i+canal]*luz-B[j+canal]);
      }
    };
    aplicar(4,.48);
    camada.resetTransform();camada.clearRect(0,0,C,C);
    camada.setTransform(0,-k,k,0,256*k,510*k);
    camada.drawImage(fotos[1],0,-150,510,300);
    aplicar(11,.68);
  }
  return new Uint8Array(B.buffer);
}
