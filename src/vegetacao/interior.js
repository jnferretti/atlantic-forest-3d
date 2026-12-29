// Raminhos internos em planos dobrados com recorte alfa. As folhas externas
// conservam a malha de inspeção. A máscara é calculada sem fotos ou canvas.
import {DataTexture,Vector3,SRGBColorSpace,LinearMipmapLinearFilter} from 'three';
import {rng} from './textura.js';

// extensão em metros, ramos por ponta, pares por haste, largura relativa
import {regionais} from './regionais.js';
const perfil={
  ...Object.fromEntries(regionais.map(({perfilMata,a,lamina})=>
    [perfilMata,[.43+.22*a,4,Math.round(7-13*lamina[0]),lamina[2]]])),
  0:[1.10,3,4,.53],16:[.58,4,7,.42],17:[.48,2,5,.5],
  25:[.86,3,4,.47],26:[1.06,3,5,.34],27:[1.16,3,5,.42],
  28:[1.25,4,5,.56],29:[.79,3,6,.46],30:[1.68,4,9,.26],31:[.94,3,4,.65]
};
export function texturaInterior(tipo){
  const N=512,bytes=new Uint8Array(N*N*4),R=rng(208+tipo);
  const [,,pares,largura]=perfil[tipo];
  // Elipse entre duas extremidades, com nervura central.
  function pintar(x,y,u,v,w,rgb){
    const dx=u-x,dy=v-y,L=Math.hypot(dx,dy),tom=.8+.35*R();
    for(let j=Math.max(0,Math.floor(Math.min(y,v)-w));j<=Math.min(N-1,Math.max(y,v)+w);j++)
      for(let i=Math.max(0,Math.floor(Math.min(x,u)-w));i<=Math.min(N-1,Math.max(x,u)+w);i++){
        const a=((i-x)*dx+(j-y)*dy)/(L*L),b=((i-x)*dy-(j-y)*dx)/(w*L);
        if((2*a-1)**2+b*b>1)continue;
        const k=4*(j*N+i),luz=tom*(Math.abs(b)<.05?1.13:1-.16*b+.12*a);
        for(let c=0;c<3;c++)bytes[k+c]=Math.min(255,rgb[c]*luz);
        bytes[k+3]=255;
      }
  }
  const verde=[82,126,49],haste=[100,88,48];
  pintar(256,-12,256,466,3,haste);
  for(let h=0;h<11;h++){
    const sinal=h%2?1:-1,y=42+34*h,dx=sinal*(154-6*h+27*R()),dy=78+33*R();
    pintar(256,y,256+dx,y+dy,2,haste);
    for(let k=1;k<=pares;k++)for(const lado of [-1,1]){
      const t=k/pares,x=256+t*dx,z=y+t*dy,L=(315/pares)*(.68+.29*R());
      pintar(x,z,x+L*sinal*(.42-lado*.5),z+L*(.32+lado*.84),L*largura*.5,verde);
    }
    if(tipo===29){
      const cor=[[251,231,248],[206,115,211],[166,74,199]][Math.floor(R()*3)];
      for(let j=0;j<5;j++){
        const a=j*Math.PI*.4;
        pintar(256+dx,y+dy,256+dx+22*Math.cos(a),y+dy+22*Math.sin(a),10,cor);
      }
    }
  }
  const t=new DataTexture(bytes,N,N);
  t.colorSpace=SRGBColorSpace;t.generateMipmaps=true;t.minFilter=LinearMipmapLinearFilter;t.needsUpdate=true;
  return t;
}

export function interior(M,base,fim,f,ao,tipo){
  if(!perfil[tipo])return;
  const [escala,n]=perfil[tipo],eixo=fim.clone().sub(base).normalize();
  const lateral=new Vector3().crossVectors(eixo,Math.abs(eixo.y)>.96?new Vector3(1,0,0):new Vector3(0,1,0)).normalize();
  for(let j=0;j<n;j++){
    const v=(f+j*.618)%1,L=escala*(.82+.31*v);
    const dir=lateral.clone().applyAxisAngle(eixo,v*6.283);
    const d=eixo.clone().multiplyScalar(.42).add(dir).normalize();
    const lado=eixo.clone().cross(d).normalize().applyAxisAngle(d,1.8*Math.sin(27*v));
    const normal=lado.clone().cross(d),q=M.p.length/3;
    const p=base.clone().lerp(fim,.28+.6*j/n);
    for(let k=0;k<=2;k++)for(const x of [-1,0,1]){
      const a=p.clone().addScaledVector(d,L*k/2).addScaledVector(lado,x*L*.47)
        .addScaledVector(normal,L*(.085*Math.abs(x)-.041*k*k));
      // U negativo identifica os ramos internos antes de separar os materiais.
      M.v(a,normal,-3+(x+1)/2,k/2,[1,1,1],4,.7,f,.6+.4*ao);
    }
    M.grade(q,2,2);
  }
}
