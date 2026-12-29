// Parâmetros artísticos por espécie. Cor de fundo, frequência horizontal e
// vertical das placas, profundidade, cobertura de líquen, umidade e lenticelas.
const perfis={
  33:[[136,122,111],32,22,.28,.49,.14,48],
  39:[[139,121,98],31,33,.81,.21,.21,180],
  43:[[105,99,84],20,17,.34,.19,.48,70],
  44:[[113,83,74],19,16,.72,.33,.34,38],
  45:[[87,76,73],29,26,.48,.14,.28,145],
  49:[[127,118,99],35,10,1.26,.18,.51,25]
};
const sat=x=>Math.max(0,Math.min(1,x));
const mistura=(a,b,t)=>a+(b-a)*t;
function faixa(a,b,x){
  const u=sat((x-a)/(b-a));
  return u*u*(3-2*u);
}

// As células se repetem nas duas bordas. A diferença de distância aos dois
// centros mais próximos define a seção das fissuras, sem linhas de grade.
function placas(x,y,n,m,ruido){
  const u=x*n,v=y*m,a=Math.floor(u),b=Math.floor(v);
  let d1=10,d2=10,tom=0;
  for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){
    const dx=u-i-.09-.82*ruido(i/n,j/m,n,m);
    const dy=v-j-.09-.82*ruido((i+7)/n,(j+3)/m,n,m);
    const d=dx*dx+dy*dy;
    if(d<d1){
      d2=d1;d1=d;tom=ruido((i+3)/n,(j+7)/m,n,m);
    }else if(d<d2)d2=d;
  }
  return [Math.sqrt(d2)-Math.sqrt(d1),tom];
}

export function gerarCasca(id,N,cores,relevo,ruido,R){
  if(!perfis[id])return false;
  const [base,n,m,profundidade,cobertura,umidade,poros]=perfis[id];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const k=j*N+i,x=i/N,y=j/N;
    const grao=R()-.5,po=ruido(x,y,223)-.5;
    const micro=ruido(x,y,103)-.5,medio=ruido(x,y,38)-.5;
    const faixaLarga=ruido(x,y,7,5)-.5;
    const u=x+.039*faixaLarga+.014*(ruido(x,y,15)-.5)+.009*medio+.004*micro+.002*po;
    const v=y+.05*(ruido(y,x,8)-.5)+.016*(ruido(y,x,22)-.5)+.009*micro+.002*po;
    const [borda,tom]=placas(u,v,n,m,ruido);
    const [fenda,placa]=placas(u+.008*medio,v,12,id===49?4:10,ruido);
    const fibra=ruido(u,v,128,19)-.5;
    const veios=ruido(u,v,56,12);
    const quebra=faixa(.25,.69,ruido(u,v,14,21)+micro*.25);
    const rachadura=(1-faixa(.005,.125,borda))*(.27+.73*quebra);
    const profunda=(1-faixa(.0,.067,fenda))*faixa(.29,.61,veios+.16*micro);
    const cavidade=profundidade*(rachadura+.74*profunda);
    const bordo=faixa(.015,.13,borda)*(1-faixa(.13,.27,borda))*quebra;
    const descama=id===44?faixa(.58,.69,placa+medio*.18):0;
    const mancha=ruido(u+.3,v,6)*.46+ruido(u,v,17)*.26+ruido(u,v,48)*.16+.12*(micro+.5)+.09*po;
    const limiar=.72-cobertura*.39;
    const liquen=faixa(limiar-.023,limiar+.023,mancha)*(.62+.25*tom);
    const halo=faixa(limiar-.055,limiar,mancha)*(1-faixa(limiar,limiar+.038,mancha));
    const agua=.49*ruido(v,u,5,7)+.31*ruido(v,u,23,31)+.20*(medio+.5)+.12*micro+.12*po;
    const musgo=faixa(.69-umidade*.37,.81-umidade*.37,agua)*(.75+.24*veios);
    const rugas=id===49?Math.pow(1-veios,3)*.64:0;
    const sombra=1-.62*sat(cavidade+rugas);
    const luz=faixaLarga*41+medio*24+micro*23+po*20+grao*22+fibra*25
      +profundidade*((tom-.5)*33+bordo*17)+(placa-.5)*17;
    for(let c=0;c<3;c++){
      let valor=(base[c]+luz+descama*[27,15,10][c])*sombra;
      valor=mistura(valor,[172,174,161][c]+luz*.62+halo*25,liquen);
      valor=mistura(valor,[81,94,48][c]+luz*.5+grao*48+po*27,musgo);
      cores[3*k+c]=valor;
    }
    relevo[k]=.12*micro+.095*po+.07*grao+.18*fibra+.14*medio
      +profundidade*(.19*tom+.15*bordo)-cavidade*.81-rugas
      +.06*liquen+musgo*(.25+.31*grao)-.16*descama;
  }
  // Lenticelas com lábio elevado e centro deprimido.
  for(let z=0;z<poros;z++){
    const x=Math.floor(R()*N),y=Math.floor(R()*N),a=1.3+R()*3.4,b=.7+R()*1.3,giro=R()*.7-.35;
    for(let j=-5;j<=5;j++)for(let i=-6;i<=6;i++){
      const d=Math.hypot(i/a,(j+giro*i)/b);
      if(d>=1.24)continue;
      const k=((y+j+N)%N)*N+(x+i+N)%N;
      const anel=(1-faixa(.1,.55,Math.abs(d-.69)))-.76*(1-faixa(.08,.51,d));
      relevo[k]+=.19*anel;
      for(let c=0;c<3;c++)cores[3*k+c]+=anel*[43,36,23][c];
    }
  }
  return true;
}
