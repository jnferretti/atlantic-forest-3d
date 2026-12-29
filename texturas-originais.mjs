// Node.js + ImageMagick. Todos os canais são calculados sem imagens de entrada.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const pasta=fileURLToPath(new URL('./texturas/',import.meta.url));
const frac=x=>x-Math.floor(x), fade=x=>x*x*(3-2*x), mix=(a,b,t)=>a+t*(b-a);
const gauss=x=>Math.exp(-x*x), onda=x=>Math.sin(2*Math.PI*x);
function hash(x,y) {
  let h=Math.imul(x,1597334677)^Math.imul(y,3812015801);
  h=Math.imul(h^(h>>>16),0x45d9f3b);
  return ((h^(h>>>16))>>>0)/4294967296;
}
// Ruído periódico nas duas direções para o encaixe em troncos.
function noise(u,v,w,h=w) {
  const x=frac(u)*w,y=frac(v)*h,i=Math.floor(x),j=Math.floor(y);
  const a=fade(x-i),b=fade(y-j),k=(i+1)%w,l=(j+1)%h;
  return mix(mix(hash(i,j),hash(k,j),a),mix(hash(i,l),hash(k,l),a),b)-.5;
}
function gravar(nome,w,h,pixel) {
  const data=Buffer.alloc(w*h*3);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const cor=pixel(x/w,y/h,x,y);
    for(let j=0;j<3;j++)data[3*(y*w+x)+j]=Math.min(255,Math.max(0,Math.round(cor[j])));
  }
  execFileSync('magick',['-size',w+'x'+h,'-depth','8','rgb:-','-quality','94',pasta+nome+'.webp'],{input:data});
}
for(const id of [28,30]){
  const tanheiro=id===28;
  gravar('mata-'+id+'-casca',512,512,(u,v,x,y)=>{
    u+=id*.17;
    const grao=hash(x,y)-.5;
    const a=u+.043*noise(u,v,7,4)+.013*noise(u,v,22,9)+.004*noise(u,v,80,33);
    const b=v+.018*onda(u)+.014*noise(u,v,9,6)+.004*noise(u,v,50,41);
    const placas=noise(a,b,17,6),fibras=noise(a,b,93,24);
    const sulco=gauss((placas+.18+.052*fibras)/.041)*(.65+noise(a,b,9,11));
    const cicatriz=gauss((frac(b*4)-.45)/.021)*(.48+noise(a,b,6,18));
    const liquen=fade(Math.min(1,Math.max(0,(noise(a,b,8,9)+.42*noise(a,b,34)+.22*noise(a,b,152)-.15)*6)));
    const tom=38*noise(a,b,5)+34*placas+26*noise(a,b,47,32)+20*noise(a,b,146,96)+17*grao
      +(tanheiro?36*fibras-43*sulco:12*fibras-15*sulco-52*cicatriz+28*noise(a,b,41,185));
    return (tanheiro?[113,101,86]:[125,126,106]).map((c,i)=>c+tom+liquen*[25,36,32][i]);
  });
  const cinza=execFileSync('magick',[pasta+'mata-'+id+'-casca.webp','-colorspace','Gray','-resize','256x256!','-depth','8','gray:-']);
  gravar('mata-'+id+'-normal',256,256,(_,__,x,y)=>{
    const h=(a,b)=>cinza[(((y+b)&255)<<8)+((x+a)&255)]/255;
    const d=(a,b)=>1.05*(h(a,b)-h(-a,-b))+.36*(h(3*a,3*b)-h(-3*a,-3*b));
    const u=-d(1,0),v=d(0,1),r=127.5/Math.hypot(u,v,1);
    return [u,v,1].map(n=>127.5+n*r);
  });
}
// As UVs da lâmina seguem a nervura central da base à ponta.
for(const id of [29,31])gravar('mata-'+id,512,256,(u,v,x,y)=>{
  const jacatirao=id===29;
  const margem=Math.abs(2*v-1+.015*onda(u)+.008*noise(u,v,22));
  const lado=v>.5?1:-1;
  const eixo=u+.004*noise(u,v,38)+lado*.018;
  const principal=gauss(margem/(.007+.017*(1-u)));
  const arco=.29+.37*Math.sin(Math.PI*u);
  const longitudinais=jacatirao?gauss((margem-arco)/.014)+.63*gauss((margem-arco*1.49)/.011):0;
  const pos=jacatirao?eixo*25-1.4*margem+.28*onda(margem):eixo*10-2.6*margem-1.15*margem*margem;
  const nervo=gauss((frac(pos)-.5)/(jacatirao?.055:.031))*(1-.65*margem);
  const rede=gauss((noise(u,v,74,35)+.24*noise(u,v,140,80))/.055);
  const luz=22*noise(u,v,6,4)+15*noise(u,v,21,12)+14*noise(u,v,78,57)
    +13*(hash(x,y)-.5)+7*rede+5*lado-10*margem+4*onda(pos);
  const veias=.92*principal+.64*longitudinais+(jacatirao?.32:.57)*nervo;
  return (jacatirao?[61,105,49]:[75,114,54]).map((c,i)=>c+luz+veias*[84,67,37][i]);
});
