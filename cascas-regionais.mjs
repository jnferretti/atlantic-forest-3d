// Gera mapas periódicos. Coordenadas de amostragem em grade
// de 165 unidades: x, y, largura, altura e rotação opcional do ramo.
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {gerarCasca} from './casca-sintetica.mjs';
import fontes from './src/vegetacao/cascasRegionais.json' with {type:'json'};
import {rng} from './src/vegetacao/textura.js';
const pasta=process.argv[2]??'tmp/cascas';
mkdirSync(pasta,{recursive:true});
const magick=(args,input)=>execFileSync('magick',args,{input,maxBuffer:128*1024*1024});
const N=512,clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>x*x*(3-2*x);
const mix=(a,b,t)=>a+(b-a)*t;
for(let id=32;id<=51;id++){
  if(process.argv.length>3 && !process.argv.slice(3).includes(String(id)))continue;
  const foto=fontes[id],R=rng(id*513);
  const cores=new Uint8ClampedArray(N*N*3),relevo=new Float32Array(N*N);
  let pixels;
  if(foto){
    const arq=pasta+'/'+id+'c.jpg';
    if(!existsSync(arq)){
      const res=await fetch(foto.imagem);
      if(!res.ok)throw Error(foto.imagem);
      writeFileSync(arq,Buffer.from(await res.arrayBuffer()));
    }
    const [x,y,w,h,a=0]=foto.uv;
    const args=['-resize','1650x1650!','-crop',w*10+'x'+h*10+'+'+x*10+'+'+y*10,'+repage'];
    if(a)args.push('-virtual-pixel','mirror','-distort','SRT','2.1,'+(-a));
    pixels=magick([arq,...args,'-resize','640x640!','-colorspace','sRGB','-depth','8','rgb:-']);
  }
  const field=Float32Array.from({length:256*256},()=>R());
  function ruido(x,y,n,m=n){
    const a=x*n,b=y*m,i=Math.floor(a),j=Math.floor(b);
    const at=(k,l)=>field[((l+m)%m)*256+(k+n)%n];
    const u=smooth(a-i),v=smooth(b-j);
    return mix(mix(at(i,j),at(i+1,j),u),mix(at(i,j+1),at(i+1,j+1),u),v);
  }
  // Fundir margens opostas sem espelhar o veio da madeira.
  function ler(x,y,c){
    const a=x+128,b=y+128,xx=Math.max(0,x-384),yy=Math.max(0,y-384),u=smooth(clamp((x-384)/128)),v=smooth(clamp((y-384)/128));
    const p=(i,j)=>pixels[3*(i+640*j)+c];
    return mix(mix(p(a,b),p(xx,b),u),mix(p(a,yy),p(xx,yy),u),v);
  }
  const media=[0,0,0];
  if(pixels)for(let k=0;k<pixels.length;k++)media[k%3]+=pixels[k]/(640*640);
  if(!gerarCasca(id,N,cores,relevo,ruido,R))for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const x=i/N,y=j/N,k=i+j*N;
    const grano=R()-.5,fino=ruido(x,y,210),r=ruido(x,y,63),v=ruido(x,y,16);
    const veio=ruido(x+.032*(v-.5)+.006*r,y,87,13);
    const umidade=ruido(x,y,5)*.54+.23*v+.14*r+.09*fino;
    const musgo=smooth(clamp((umidade-.592)*8))*(.6+.4*fino);
    const ilha=ruido(x+.31,y+.17,12)*.58+.26*r+.16*fino;
    const liquen=clamp((ilha-.72)*32)*(.66+.18*fino);
    const placa=id===35?clamp((v+.14*r-.6)*20)*23:0;
    const sulco=(veio-.5)*(id===40?69:21);
    const detalhe=grano*17+12*(fino-.5)+sulco+placa;
    let l=0;
    for(let c=0;c<3;c++){
      const fundo=foto?(ler(i,j,c)-media[c])*.82+media[c]*.38+[82,74,64][c]
        :(id===35?[132,126,115]:[115,112,104])[c]+26*(v-.5)+13*(r-.5);
      const tom=mix(mix(fundo+detalhe,[62,85,33][c]+grano*49+r*19,musgo),
        [160,169,143][c]+fino*32,liquen);
      cores[3*k+c]=tom;
      l+=tom/3;
    }
    relevo[k]=l*.006+musgo*(.34+.21*grano)+.07*liquen+.12*veio;
  }
  const normal=new Uint8ClampedArray(cores.length);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const h=(x,y)=>relevo[((j+y+N)%N)*N+(i+x+N)%N];
    const x=h(-1,0)-h(1,0),y=h(0,-1)-h(0,1),s=127/Math.hypot(x,y,1);
    normal.set([128+x*s,128+y*s,128+s],3*(j*N+i));
  }
  for(const [tipo,dados] of [['casca',cores],['normal',normal]])
    writeFileSync('texturas/mata-'+id+'-'+tipo+'.webp',magick(['-size','512x512','-depth','8','rgb:-','-quality',tipo==='normal'?'84':'90','webp:-'],dados));
}
