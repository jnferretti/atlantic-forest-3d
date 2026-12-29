// Projeção de folhas em ramos distantes. Um único mapa por espécie,
// com aberturas irregulares para a luz atravessar a copa.
import {rng} from './textura.js';
export function ramagemRegional(id,folha){
  const N=384,mapa=Buffer.alloc(N*N*4),R=rng(311*id);
  function segmento(x,y,ang,L,w,luz,haste=false){
    const dx=Math.cos(ang),dy=Math.sin(ang),x1=x+dx*L,y1=y+dy*L;
    for(let j=Math.max(0,Math.floor(Math.min(y,y1)-w));j<Math.min(N,Math.max(y,y1)+w);j++)
      for(let i=Math.max(0,Math.floor(Math.min(x,x1)-w));i<Math.min(N,Math.max(x,x1)+w);i++){
        const u=((i-x)*dx+(j-y)*dy)/L,v=.5+((i-x)*dy-(j-y)*dx)/(2*w);
        if(u<0||u>=1||v<0||v>=1)continue;
        const k=4*(i+j*N),p=4*(Math.floor(384*u)+384*Math.floor(192*v));
        if(!haste&&folha[p+3]<128)continue;
        for(let c=0;c<3;c++)mapa[k+c]=haste?[81,72,41][c]:Math.min(255,folha[p+c]*luz);
        mapa[k+3]=255;
      }
  }
  for(let j=0;j<5;j++){
    const a=.62+j*.46+.22*R(),L=185+115*Math.sin(a)*R(),x=192,y=12;
    segmento(x,y,a,L,1.3,1,true);
    for(let k=0;k<7;k++){
      const u=.26+.72*k/6,b=a+(k%2?1:-1)*(.4+.92*R()),s=45+65*R();
      const px=x+L*u*Math.cos(a),py=y+L*u*Math.sin(a);
      segmento(px,py,b,s,.78,1,true);
      for(let h=0;h<9;h++){
        const t=(h+1)/9,dir=b+(h%2?1:-1)*(.3+1.12*R());
        const len=24+36*R();
        segmento(px+s*t*Math.cos(b),py+s*t*Math.sin(b),dir,len,len*(.17+.13*R()),.58+.64*R());
      }
    }
  }
  return mapa;
}
