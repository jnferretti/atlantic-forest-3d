import {BufferGeometry,DataTexture,DynamicDrawUsage,Float32BufferAttribute,FloatType,InstancedBufferAttribute,RGBAFormat} from 'three';

// Uma linha por planta próxima. A linha zero é imóvel e compartilhada
// pelas instâncias distantes. O índice zero de cada linha é a mola coletiva.
const COL=32,LIN=128;
export function prepararGalhos(g,inicios,cartoes){
  if(!inicios?.length)return g;
  const p=g.attributes.position,pares=new Float32Array(2*p.count),ramos=[];
  const faixas=inicios.map((v,i)=>Array.isArray(v)?v:[v,i]);
  for(let i=0;i<faixas.length;i++){
    const [a,id]=faixas[i],b=faixas[i+1]?.[0]??cartoes??p.count;
    if(a>=b)continue;
    let ponta=a,l2=0;
    for(let j=a;j<b;j++){
      const d=p.getX(j)**2+p.getY(j)**2+p.getZ(j)**2;
      if(d>l2){l2=d;ponta=j;}
    }
    const L=Math.max(.05,Math.sqrt(l2));
    if(!ramos[id]||ramos[id].L<L)ramos[id]={x:p.getX(ponta),y:p.getY(ponta),z:p.getZ(ponta),L};
  }
  for(let i=0;i<faixas.length;i++){
    const [a,id]=faixas[i],b=faixas[i+1]?.[0]??cartoes??p.count;
    if(a>=b)continue;
    const L=ramos[id].L;
    for(let j=a;j<b;j++){
      const h=Math.max(0,p.getY(j)),u=Math.min(1,Math.hypot(p.getX(j),h,p.getZ(j))/L);
      pares[j*2]=id+1;pares[j*2+1]=u*u*Math.min(1,h/.09);
    }
  }
  // Os cartões da sebe são desenhados depois das hastes. Vincular cada
  // superfície inteira à haste mais próxima da sua inserção.
  if(cartoes!=null){
    const idx=g.index.array;
    let id=0,fim=cartoes-1;
    for(let i=0;i<idx.length;i+=3){
      const j=idx[i];if(j<cartoes)continue;
      if(j>fim){
        let menor=Infinity;
        for(let k=0;k<ramos.length;k++){
          const r=ramos[k],d=(p.getX(j)-r.x)**2+(p.getY(j)-r.y)**2+(p.getZ(j)-r.z)**2;
          if(d<menor){menor=d;id=k+1;}
        }
      }
      for(let l=i;l<i+3;l++){
        const v=idx[l];fim=Math.max(fim,v);pares[v*2]=id;
        pares[v*2+1]=Math.min(1,Math.max(0,p.getY(v)/ramos[id-1].L));
      }
    }
  }
  if(ramos.length>=COL)throw Error('Galhos demais para uma instância');
  g.setAttribute('aGalho',new Float32BufferAttribute(pares,2));
  g.userData.ramos=ramos;
  return g;
}

export function criarGalhos(q){
  const limite=q.movel||q.nivel==='baixa'?100:q.nivel==='alta'?300:200;
  const dados=new Float32Array(COL*LIN*4),mapa=new DataTexture(dados,COL,LIN,RGBAFormat,FloatType);
  mapa.needsUpdate=true;
  const materiais=new WeakMap(),plantas=new Map(),livres=[],fila=[],lotes=new Set();
  for(let i=LIN-1;i>0;i--)livres.push(i);
  const stats={ativas:0,agrupadas:0,limite,ms:0};
  function material(m){
    if(materiais.has(m))return materiais.get(m);
    const novo=m.clone();
    novo.defines={...m.defines,MOLAS_GALHOS:1};
    for(const k of ['folhasGPU','faixaGPU','subbosqueGPU','cascaGPU','contatoGPU'])novo[k]=m[k];
    novo.galhosGPU=mapa;
    novo.onBeforeCompile=(s,r)=>{m.onBeforeCompile(s,r);s.uniforms.tGalhos={value:mapa};};
    novo.customProgramCacheKey=()=>m.customProgramCacheKey()+'-galhos';
    materiais.set(m,novo);
    return novo;
  }
  function lote(g,n){
    // Compartilhar os vértices entre detalhe, transição e sombra, mas
    // cada lista de instâncias tem ordem e capacidade próprias.
    const geo=new BufferGeometry();
    geo.index=g.index;geo.attributes={...g.attributes};geo.userData=g.userData;
    geo.boundingBox=g.boundingBox;geo.boundingSphere=g.boundingSphere;
    geo.setAttribute('aLinha',new InstancedBufferAttribute(new Float32Array(n),1).setUsage(DynamicDrawUsage));
    return geo;
  }
  let quadro=0;
  function iniciar(){quadro++;fila.length=0;lotes.clear();}
  function incluir(M,n,x,y,z,c,s,e,foco){
    const atributo=M.geometry.attributes.aLinha;
    atributo.array[n]=0;lotes.add(atributo);
    const d=(x-foco.x)**2+(z-foco.z)**2;
    if(d>25||Math.abs(y-foco.y)>2)return;
    const chave=x+'|'+z+'|'+y;
    let p=plantas.get(chave);
    if(!p){p={x,y,z,c,s,e,linha:0,refs:[],molas:[]};plantas.set(chave,p);}
    if(p.quadro!==quadro){
      p.quadro=quadro;p.d=d;p.refs.length=0;p.ramos=M.geometry.userData.ramos;
      fila.push(p);
    }
    if(M.name.startsWith('praca-macro-'))p.ramos=M.geometry.userData.ramos;
    p.refs.push(atributo,n);
  }
  let sujo=false;
  function soltar(p){
    if(!p.linha)return;
    dados.fill(0,p.linha*COL*4,(p.linha+1)*COL*4);
    livres.push(p.linha);p.linha=0;p.molas.length=0;sujo=true;
  }
  function distribuir(){
    for(const [k,p] of plantas)if(p.quadro!==quadro){soltar(p);plantas.delete(k);}
    fila.sort((a,b)=>a.d-b.d);
    for(let i=LIN-1;i<fila.length;i++)soltar(fila[i]);
    fila.length=Math.min(LIN-1,fila.length);
    for(const p of fila){
      if(!p.linha)p.linha=livres.pop();
      for(let i=0;i<p.refs.length;i+=2)p.refs[i].array[p.refs[i+1]]=p.linha;
    }
    for(const a of lotes)a.needsUpdate=true;
  }
  const alvo={x:0,y:0,z:0};
  function atualizar(dt,contato){
    const inicio=performance.now();
    stats.ativas=stats.agrupadas=0;
    const passos=Math.max(1,Math.ceil(Math.min(.1,dt)*90)),h=Math.min(.1,dt)/passos;
    for(const p of fila){
      const base=p.linha*COL*4;
      if(p.d>=4){
        // Depois de sair do alcance, conservar o impulso médio das hastes.
        if(p.molas.length>1){
          const m={x:0,y:0,z:0,vx:0,vy:0,vz:0};
          let n=0;
          for(const r of p.molas)if(r){for(const k in m)m[k]+=r[k];n++;}
          if(n)for(const k in m)m[k]/=n;
          p.molas.length=0;if(n)p.molas[0]=m;
          dados.fill(0,base,base+COL*4);sujo=true;
        }
        if(p.molas[0]){integrar(p,0,base,16,0);stats.agrupadas++;}
        continue;
      }
      if(p.molas[0])integrar(p,0,base,16,0);
      for(let i=0;i<p.ramos.length;i++){
        const r=p.ramos[i],j=i+1,k=base+j*4;
        const x=p.c*r.x+p.s*r.z,z=p.c*r.z-p.s*r.x,y=r.y*p.e;
        const forca=contato.amostrar(p.x,p.y,p.z,x,y,z,alvo);
        if(!forca&&!p.molas[j])continue;
        const omega=12+6/(.5+r.L*p.e)+3*Math.sin(j*7.31);
        integrar(p,j,k,omega,forca);
      }
    }
    if(sujo){mapa.needsUpdate=true;sujo=false;}
    stats.ms=performance.now()-inicio;
    function integrar(p,j,k,omega,f){
      if(stats.ativas>=limite){
        if(p.molas[j]){p.molas[j]=null;dados.fill(0,k,k+4);sujo=true;}
        return;
      }
      const m=p.molas[j]??={x:0,y:0,z:0,vx:0,vy:0,vz:0};
      const K=omega*omega,D=omega*(f?1.28:.55);
      for(let i=0;i<passos;i++){
        m.vx+=h*((f*alvo.x-m.x)*K-D*m.vx);
        m.vy+=h*((f*alvo.y-m.y)*K-D*m.vy);
        m.vz+=h*((f*alvo.z-m.z)*K-D*m.vz);
        m.x+=h*m.vx;m.y+=h*m.vy;m.z+=h*m.vz;
      }
      if(!f&&m.x*m.x+m.y*m.y+m.z*m.z+(m.vx*m.vx+m.vy*m.vy+m.vz*m.vz)/K<1e-6){
        p.molas[j]=null;dados.fill(0,k,k+4);
      }else{
        stats.ativas++;dados[k]=m.x;dados[k+1]=m.y;dados[k+2]=m.z;
      }
      sujo=true;
    }
  }
  return {material,lote,iniciar,incluir,distribuir,atualizar,stats,mapa};
}
