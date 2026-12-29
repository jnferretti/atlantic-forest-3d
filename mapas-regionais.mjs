// Projeção das fotografias no espaço UV da lâmina. As coordenadas da
// nervura foram marcadas numa grade 240x240, independentemente da proporção.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {ramagemRegional} from './src/vegetacao/ramagemRegional.js';
import fotos from './src/vegetacao/fotosRegionais.json' with {type:'json'};
const pasta=process.argv[2]??'tmp/fotos-regionais';
mkdirSync(pasta,{recursive:true});
const magick=(args,input)=>execFileSync('magick',args,{input,maxBuffer:128*1024*1024});
mkdirSync('jardim/referencias',{recursive:true});
for(const [id,{imagem,uv}] of Object.entries(fotos)){
  const arq=pasta+'/orig'+id+'.jpg';
  if(!existsSync(arq)){
    const res=await fetch(imagem);
    if(!res.ok)throw Error(imagem);
    writeFileSync(arq,Buffer.from(await res.arrayBuffer()));
  }
  magick([arq,'-thumbnail','960x960>','-strip','-quality','87','jardim/referencias/mata-'+id+'.webp']);
  const [w,h]=magick(['identify','-format','%w %h',arq]).toString().split(' ').map(Number);
  const pix=magick([arq,'-colorspace','sRGB','-depth','8','rgb:-']);
  const [x0,y0,xm,ym,x1,y1,raio]=uv;
  const n=384,m=192,amostras=new Float32Array(n*m*3),media=[0,0,0];
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const t=i/(n-1),v=j/(m-1)*2-1;
    const arco=4*t*(1-t),l=raio*Math.max(-1,Math.min(1,v/Math.max(.18,arco**.58)));
    const a=Math.atan2(y1-y0,x1-x0);
    const x=(x0+(x1-x0)*t+arco*(xm-(x0+x1)/2)-l*Math.sin(a))*w/240;
    const y=(y0+(y1-y0)*t+arco*(ym-(y0+y1)/2)+l*Math.cos(a))*h/240;
    if(x<0||x>=w-1||y<0||y>=h-1)throw Error(id+" UV inválida");const p=3*(Math.floor(y)*w+Math.floor(x)),u=x%1,b=y%1;
    for(let c=0;c<3;c++){
      const k=p+c,s=(1-b)*((1-u)*pix[k]+u*pix[k+3])+b*((1-u)*pix[k+w*3]+u*pix[k+w*3+3]);
      media[c]+=s/(n*m);
      amostras[(j*n+i)*3+c]=s;
    }
  }
  // Compensar exposição e contraluz. Na exsicata usar apenas luminância.
  const rgb=new Uint8ClampedArray(amostras.length);
  for(let k=0;k<rgb.length;k++){
    const c=k%3,p=k-c;
    const brilho=(amostras[p]+2*amostras[p+1]+amostras[p+2])/(media[0]+2*media[1]+media[2]);
    const pigmento=id==='35'?0:.26;
    rgb[k]=[91,135,58][c]*(.17+.83*brilho)*(1-pigmento)+pigmento*amostras[k];
  }
  // Recorte curvo suaviza a silhueta entre os vértices do ramo secundário.
  const rgba=Buffer.alloc(n*m*4);
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const t=i/(n-1),x=2*j/(m-1)-1,k=j*n+i;
    const margem=Math.sin(Math.PI*t)**.68*(.865+.024*Math.sin(11*t+Number(id))+.014*Math.sin(43*t));
    for(let c=0;c<3;c++)rgba[4*k+c]=rgb[k*3+c];
    rgba[4*k+3]=Math.abs(x)<margem?255:0;
  }
  writeFileSync('texturas/mata-'+id+'-ramagem.webp',magick(['-size','384x384','-depth','8','rgba:-','-quality','86','webp:-'],ramagemRegional(+id,rgba)));
  writeFileSync('texturas/mata-'+id+'.webp',magick(['-size',n+'x'+m,'-depth','8','rgba:-','-quality','94','webp:-'],rgba));
}
