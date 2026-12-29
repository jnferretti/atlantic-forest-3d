// Vriesea carinata Wawra. Porte e proporções com base na Flora Neotropica
// https://www.worldfloraonline.org/taxon/wfo-0000601233
// https://hortflora.rbg.vic.gov.au/taxon/adae62ba-5340-11e7-b82b-005056b0018f
// Coordenadas em metros. O colo da roseta está na origem.
import * as T from 'three';

const {sin,cos,PI,abs,pow}=Math;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const cor=hex=>new T.Color(hex);
const cima=V(0,1,0);
const faixa=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
const radial=a=>V(cos(a),0,sin(a));

// Uma superfície por material. Grades vizinhas de órgãos diferentes não
// compartilham normais, inclusive na inserção de cada bráctea.
function superficie(grupo,nome,aspereza,map=null){
  const ramos=[];
  const xyz=[],foto=[],uv=[],cores=[],indices=[];
  function grade(n,m,amostra){
    const inicio=xyz.length/3;
    for(let j=0;j<=n;j++)for(let k=0;k<=m;k++){
      const [p,c,u=k/m,v=j/n]=amostra(j/n,k/m,j);
      xyz.push(p.x,p.y,p.z);cores.push(c.r,c.g,c.b);uv.push(u,v);if(nome==='Folhas e bainhas')foto.push(j/n,k/m);
      if(j<n&&k<m){
        const a=inicio+j*(m+1)+k,b=a+m+1;
        indices.push(a,a+1,b,b,a+1,b+1);
      }
    }
  }
  function finalizar(){
    const g=new T.BufferGeometry();g.userData.ramos=ramos;
    for(const [s,a,n] of [['position',xyz,3],['color',cores,3],['uv',uv,2]])
      g.setAttribute(s,new T.Float32BufferAttribute(a,n));
    if(foto.length)g.setAttribute('uvFoto',new T.Float32BufferAttribute(foto,2));
    g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
    const material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,
      roughness:aspereza,map,bumpMap:map,bumpScale:map ? .00019 : 0});
    const malha=new T.Mesh(g,material);
    malha.name=nome;malha.castShadow=malha.receiveShadow=true;grupo.add(malha);
  }
  return {grade,finalizar,ramo(){ramos.push(xyz.length/3);}};
}

// Fibras finas acompanham o comprimento da lâmina. As nervuras principais
// são geométricas. Os mipmaps filtram os traços menores durante o afastamento.
function estrias(){
  const w=128,h=256,a=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=i/w,v=j/h,z=2*PI*u+.009*sin(2*PI*v+u*14);
    const f=Math.round(234+8*sin(16*z)+5*cos(39*z+1.4)+4*cos(54*z+v*3)+3*sin(j*.45+i*2.4));
    a.set([f,f,f,255],4*(j*w+i));
  }
  const tex=new T.DataTexture(a,w,h);
  tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex;
}

export function criar(){
  const grupo=new T.Group();
  grupo.name='Vriesea carinata';
  const folhas=superficie(grupo,'Folhas e bainhas',.47,estrias());
  const espiga=superficie(grupo,'Escapo e brácteas carenadas',.37);
  const flores=superficie(grupo,'Flores tubulares e estames',.52);
  let semente=19569;
  function acaso(){semente=(Math.imul(1664525,semente)+1013904223)>>>0;return semente/4294967296;}

  for(let i=0;i<19;i++){
    folhas.ramo();
    const jovem=i/18,a=i*2.39996+.18*acaso(),f=acaso()*6.28;
    const d=radial(a),lado=radial(a+PI/2),L=.156+.042*sin(PI*jovem)+.013*acaso();
    const largura=.014+.006*acaso(),torcao=acaso()-.5;
    const abertura=2.5-1.92*jovem+.22*acaso();
    const verde=cor(0x557630).lerp(cor(0x9abc51),.24+.4*acaso()+.18*jovem);
    const bainha=cor(0x804535).lerp(cor(0xb6b568),.12+.65*jovem);
    let eixo=d.clone().multiplyScalar(.003+.009*(1-jovem));
    const n=38,centros=[],angulos=[];
    for(let j=0;j<=n;j++){
      const t=j/n,ang=.1+abertura*(.67*faixa(.075,.65,t)+.33*t*t);
      if(j)eixo=eixo.clone().addScaledVector(d,sin(ang)*L/n)
        .addScaledVector(cima,cos(ang)*L/n).addScaledVector(lado,.07*sin(5*t+f)*L/n);
      centros.push(eixo);angulos.push(ang);
    }
    folhas.grade(n,12,(t,u,j)=>{
      const x=2*u-1,b=abs(x),ang=angulos[j],base=1-faixa(.10,.36,t);
      const normal=d.clone().multiplyScalar(-cos(ang)).addScaledVector(cima,sin(ang));
      const ponta=1-.993*pow(faixa(.86,1,t),2.25);
      const r=largura*.5*ponta*(1+.63*base+.04*sin(9*t+f));
      const curva=.10*x*x+.53*base*x*x+.028*cos(3*PI*x)-.036*Math.exp(-x*x*130);
      const altura=r*(curva+x*torcao*t+.045*b*b*sin(19*t+f+x));
      const p=centros[j].clone().addScaledVector(lado,x*r).addScaledVector(normal,altura);
      const c=verde.clone().lerp(bainha,base).multiplyScalar((.54+.46*faixa(.02,.43,t))*(.98+.08*b+.11*Math.exp(-x*x*90)));
      if(i<4)c.lerp(cor(0x916338),faixa(.87+.025*i,1,t+.023*sin(x*7+f)));
      else c.lerp(cor(0xbabb62),.28*faixa(.84,1,t));
      return [p,c,u,t+f];
    });
  }

  function tubo(lote,base,eixo,L,raio,corEm,n=5,m=9){
    const a=V().crossVectors(eixo,V(0,0,1)).normalize(),b=V().crossVectors(eixo,a);
    lote.grade(n,m,(t,u)=>{
      const r=raio(t),p=base.clone().addScaledVector(eixo,t*L)
        .addScaledVector(a,r*cos(2*PI*u)).addScaledVector(b,r*sin(2*PI*u));
      return [p,corEm(t)];
    });
  }
  const eixo=V(.112,1,-.064).normalize(),ponto=h=>eixo.clone().multiplyScalar(h);
  tubo(espiga,V(),eixo,.243,t=>.0028-.00145*t,t=>cor(0x81913e).lerp(cor(0xd63928),t),16,12);
  // Bainhas estreitas e sobrepostas envolvendo o escapo ereto.
  for(let i=0;i<9;i++){
    const d=radial(i*2.4),lado=radial(i*2.4+PI/2);
    espiga.grade(12,8,(t,u)=>{
      const x=u*2-1,r=.0031+.0008*sin(t*PI)+.004*t**5;
      const ang=x*(2.1-2.08*t*t);
      const p=ponto(.023+i*.018+.036*t).addScaledVector(d,r*cos(ang)).addScaledVector(lado,r*sin(ang));
      return [p,cor(0x718035).lerp(cor(0xdf4220),faixa(2,8,i+t)).multiplyScalar(.68+.32*t)];
    });
  }

  // Duas fileiras no mesmo plano. A quilha da bráctea fica abaixo da
  // flor, e as margens se curvam ao redor do tubo amarelo.
  const lateral=V(1,-.112,0).normalize(),frente=V().crossVectors(lateral,eixo).normalize();
  for(let i=0;i<10;i++){
    const lado=i%2?1:-1,tipo=i/9,ang=1.16-.48*tipo+.06*acaso(),raiz=ponto(.186+i*.0062);
    const d=eixo.clone().multiplyScalar(cos(ang)).addScaledVector(lateral,lado*sin(ang));
    const alto=eixo.clone().multiplyScalar(sin(ang)).addScaledVector(lateral,-lado*cos(ang));
    const L=.030+.005*acaso(),r=.006+.002*acaso();
    espiga.grade(18,10,(t,u)=>{
      const x=2*u-1,b=abs(x),largura=r*(.71+.29*sin(PI*t))*(1-.992*t**3);
      const p=raiz.clone().addScaledVector(d,L*t)
        .addScaledVector(frente,x*largura*.78)
        .addScaledVector(alto,largura*(b*.89-.66)+.0043*t**5);
      const c=cor(0xaf1420).lerp(cor(0xff3920),faixa(.0,.68,t)+.08*b);
      c.lerp(cor(0xffbf24),faixa(.63,.88,t+.097*b)+.12*faixa(.85,1,b)*(1-t))
        .lerp(cor(0x9bad28),faixa(.88,1,t)).multiplyScalar(.83+.16*b);
      return [p,c];
    });
    if(i!==2&&i!==5)continue;
    const boca=raiz.clone().addScaledVector(alto,.0023);
    const floral=d.clone().addScaledVector(alto,.125).normalize();
    const comprimento=.041+.002*acaso();
    for(let k=0;k<3;k++){
      flores.grade(14,6,(t,u)=>{
        const a=2*PI*k/3+(u-.5)*2.28,abertura=faixa(.76,1,t);
        const r=.0026+.0006*sin(PI*t)+.00135*abertura;
        const p=boca.clone().addScaledVector(floral,comprimento*t-.0017*abertura*(2*u-1)**2)
          .addScaledVector(frente,r*cos(a)).addScaledVector(alto,r*sin(a));
        return [p,cor(0xffce31).lerp(cor(0x83ab30),faixa(.82,.99,t)).multiplyScalar(.8+.2*sin(PI*u))];
      });
    }
    for(let k=0;k<6;k++){
      const a=k*PI/3;
      const base=boca.clone().addScaledVector(floral,comprimento-.004)
        .addScaledVector(frente,.0018*cos(a)).addScaledVector(alto,.0018*sin(a));
      const L=.007+.002*acaso();
      tubo(flores,base,floral,L,()=>.00016,()=>cor(0xffeda8),2,5);
      tubo(flores,base.clone().addScaledVector(floral,L),floral,.0018,
        t=>.00042*(.1+.9*sin(PI*t)),()=>cor(0xb57224),4,6);
    }
    tubo(flores,boca,floral,comprimento+.006,t=>.00025+.0002*t**15,()=>cor(0xfaf6b2));
  }
  folhas.finalizar();espiga.finalizar();flores.finalizar();
  return grupo;
}
