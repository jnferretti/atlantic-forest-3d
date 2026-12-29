// Nidularium innocentii. Escala em metros, colo na origem, Y para cima.
// Referências de morfologia: Revista Brasileira de Sementes (2010),
// ficha CNCFlora de N. innocentii e HortFlora, Royal Botanic Gardens Victoria.
// O porte e a intensidade da pigmentação representam um exemplar possível.
import * as T from 'three';

const {PI,sin,cos,abs,min,max}=Math,TAU=PI*2;
const V=(...args)=>new T.Vector3(...args),cor=hex=>new T.Color(hex);
const suave=(a,b,v)=>T.MathUtils.smoothstep(v,a,b);
function semente(inicio){
  let s=inicio;
  return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
}

// Estrias longitudinais, linhas secundárias e pequenas diferenças de cera.
// Textura numérica local, sem dependência de canvas, rede ou fotografias.
function cuticula(){
  const w=256,h=512,bytes=new Uint8Array(w*h*4),R=semente(817);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const t=y/h,u=x+.67*sin(TAU*t*2+x*.011)+.16*sin(TAU*t*7);
    const g=.5+.5*cos(TAU*(u/10+.12*sin(u*.091)));
    const risca=cos(TAU*u/3.2)*.035+g**6*.13+.055*sin(u*.53);
    const c=Math.round(255*min(1,.78+risca+.055*R()+.025*cos(y*.6+x*.02)));
    bytes.set([c,c,c,255],4*(y*w+x));
  }
  const mapa=new T.DataTexture(bytes,w,h);
  mapa.wrapS=mapa.wrapT=T.RepeatWrapping;
  mapa.generateMipmaps=true;
  mapa.minFilter=T.LinearMipmapLinearFilter;
  mapa.magFilter=T.LinearFilter;
  mapa.needsUpdate=true;
  return mapa;
}

function superficie(){
  const ramos=[];
  const pos=[],foto=[],cores=[],uv=[],indices=[];
  function ponto(p,c,u,v,t=-1,s=-1){
    foto.push(t,s);
    pos.push(p.x,p.y,p.z);cores.push(c.r,c.g,c.b);uv.push(u,v);
    return pos.length/3-1;
  }
  function quadros(n,m,gerar){
    const inicio=pos.length/3;
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++)gerar(j/n,i/m);
    for(let j=0;j<n;j++)for(let i=0;i<m;i++){
      const a=inicio+j*(m+1)+i,b=a+m+1;
      indices.push(a,a+1,b,b,a+1,b+1);
    }
  }
  function malha(nome,op){
    const g=new T.BufferGeometry();g.userData.ramos=ramos;
    if(nome==='Folhas e bainhas')g.setAttribute('uvFoto',new T.Float32BufferAttribute(foto,2));
    for(const [k,v,n] of [['position',pos,3],['color',cores,3],['uv',uv,2]])
      g.setAttribute(k,new T.Float32BufferAttribute(v,n));
    g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
    const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...op}));
    m.name=nome;m.castShadow=m.receiveShadow=true;
    return m;
  }
  return {ponto,quadros,malha,indices,ramo(){ramos.push(pos.length/3);}};
}

function folha(M,R,a,idade,bractea,altura){
  const fase=TAU*R(),d=V(cos(a),0,sin(a)),lado=V(-sin(a),0,cos(a));
  const L=bractea?.065+.026*idade+.012*R():.24+.21*idade+.072*R();
  const W=bractea?.033+.026*idade:.042+.023*R();
  const giro=(R()-.5)*(bractea?.45:1.52),desvio=(R()-.5)*L*.22;
  const verde=cor(bractea?0x8d993d:0x477830).lerp(cor(0x91ae42),R()*.42);
  const vermelho=cor(0xc12038).lerp(cor(0xf04b35),R()*.62);
  const ponta=bractea?.33+.32*idade+.07*R():.9+.075*R();
  const bordaSeca=!bractea&&idade>.71&&R()<.66;
  const n=bractea?18:32;
  const eixo=[d.clone().multiplyScalar(bractea?.015:.012+.016*idade)];
  eixo[0].y=altura;
  const abertura=bractea?.55+idade*.62:.61+.92*idade+.16*R();
  for(let j=0;j<n;j++){
    const t=(j+.5)/n;
    const ang=bractea?.44+abertura*suave(0,.82,t):
      .08+abertura*(1-Math.exp(-4*t))+.79*idade*t**3+.07*sin(6*t+fase);
    const p=eixo[j].clone().addScaledVector(d,L/n*sin(ang));
    p.y+=L/n*cos(ang);
    eixo.push(p);
  }
  function secao(t,u){
    const j=min(n-1,Math.floor(t*n)),p=eixo[j].clone().lerp(eixo[j+1],t*n-j);
    const dir=eixo[j+1].clone().sub(eixo[j]).normalize();
    const lat=lado.clone().applyAxisAngle(dir,giro*t**1.45);
    const normal=V().crossVectors(lat,dir);
    const perfil=bractea?.57+.49*sin(PI*t):.88+.17*cos(7*t)+.11*sin(4*t);
    const raio=.5*W*perfil*(1-.985*suave(bractea?.57:.81,1,t));
    const onda=.034*sin(29*t+fase+u*2)*t;
    const sulco=(.52-.38*t)*u*u+.042*Math.exp(-55*u*u)+onda*u*u;
    p.addScaledVector(lado,desvio*t*t).addScaledVector(lat,raio*u).addScaledVector(normal,raio*sulco);
    return {p,lat,dir};
  }
  M.quadros(n,10,(t,s)=>{
    const u=2*s-1,c=verde.clone();
    if(bractea)c.lerp(vermelho,suave(ponta-.24,ponta+.09,t+.08*u*u));
    else{
      c.lerp(cor(0x896e3a),.66*(1-suave(0,.17,t)));
      if(bordaSeca)c.lerp(cor(0xa16936),suave(ponta-.035,ponta+.016,t+.027*sin(8*u+fase)));
    }
    c.multiplyScalar((.48+.72*suave(0,.54,t))*(1+.17*Math.exp(-80*u*u)+.055*cos(16*u+fase)));
    M.ponto(secao(t,u).p,c,s+.18*sin(fase),t*(bractea?.55:1.6)+fase,t,s);
  });
  // Dentes marginais curtos e recurvados, presos nos dois lados da lâmina.
  for(const sinal of [-1,1])for(let j=bractea?8:4;j<n-2;j+=bractea?2:1){
    const t=j/n,raiz=secao(t,sinal),fim=secao((j+1)/n,sinal);
    const corDente=bractea&&t>ponta?vermelho:cor(0x98a44d);
    const p=raiz.p.clone().addScaledVector(raiz.lat,sinal*(.00075+.00085*R()))
      .addScaledVector(raiz.dir,.002);
    const k=M.ponto(raiz.p,corDente,0,0);
    M.ponto(p,corDente,.01,.01);
    M.ponto(raiz.p.clone().lerp(fim.p,.17),corDente,0,.02);
    M.indices.push(k,k+1,k+2);
  }
}

// Cada flor séssil tem três sépalas e três pétalas unidas em tubo,
// com as extremidades arredondadas curvadas para dentro.
function flor(M,p,a,aberta,R){
  const L=aberta?.035+.009*R():.022+.007*R();
  const eixo=V(.18*cos(a),1,.18*sin(a)).normalize();
  const x=V(-sin(a),0,cos(a)),z=V().crossVectors(eixo,x);
  for(let i=0;i<6;i++){
    const sepala=i<3,centro=a+i*TAU/3+(sepala?0:PI/3);
    const c=cor(sepala?0x769640:0xe1dbab),fim=cor(sepala?0xc1cf7d:0xfffdf5);
    M.quadros(8,6,(t,u)=>{
      const s=u*2-1,livre=suave(.69,1,t);
      const r=sepala?.0048-.0019*t:.0032+.001*t+(aberta?.0027:-.0022)*livre;
      const ang=centro+s*(1.12-.34*livre);
      const y=(sepala?.71:1)*L*t-.0035*s*s*livre;
      const q=p.clone().addScaledVector(eixo,y).addScaledVector(x,r*cos(ang)).addScaledVector(z,r*sin(ang));
      q.y-=livre**4*(aberta?.0026:0);
      M.ponto(q,c.clone().lerp(fim,suave(.15,.84,t)),u,t);
    });
  }
}

export function criar(){
  const grupo=new T.Group(),R=semente(317209);
  grupo.name='Nidularium innocentii';
  const folhas=superficie(),bracteas=superficie(),flores=superficie();
  // Caule curto sob as bainhas sobrepostas, com receptáculo compacto.
  folhas.quadros(8,24,(t,u)=>{
    const r=.014+.009*sin(PI*t)+.013*suave(.8,1,t);
    folhas.ponto(V(r*cos(TAU*u),.097*t,r*sin(TAU*u)),cor(0x5a6031),u,t);
  });
  folhas.quadros(1,24,(t,u)=>{
    const r=.027*(1-.99*t);
    folhas.ponto(V(r*cos(TAU*u),.097+.004*t,r*sin(TAU*u)),cor(0x889344),u,t);
  });
  for(let i=0;i<22;i++){
    folhas.ramo();
    const idade=1-i/22;
    folha(folhas,R,2.399963*i+.14*R(),idade,false,.001+.00235*i);
  }
  // O capítulo repousa dentro do tanque, sem haste projetada acima da copa.
  for(let i=0;i<12;i++)folha(bracteas,R,2.399963*i+.18,1-i/12,true,.063+i*.0021);
  for(let i=0;i<15;i++){
    const a=i*2.399963,r=.0068*Math.sqrt(i);
    flor(flores,V(r*cos(a),.097+.003*R(),r*sin(a)),a,i%3!==0,R);
  }
  const mapa=cuticula();
  grupo.add(folhas.malha('Folhas e bainhas',{map:mapa,bumpMap:mapa,bumpScale:.000095,roughness:.47}),
    bracteas.malha('Brácteas primárias',{map:mapa,bumpMap:mapa,bumpScale:.00005,roughness:.43}),
    flores.malha('Flores e botões',{roughness:.61}));
  return grupo;
}
