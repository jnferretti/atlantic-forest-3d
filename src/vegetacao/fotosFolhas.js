// As duas imagens usam UVs com a nervura horizontal, base à esquerda.
export async function carregarFotos(){
  const controle=new AbortController(),timer=setTimeout(()=>controle.abort(),4500);
  try{
    const dados=await Promise.all(['goiaba','heliconia'].map(async nome=>{
      const r=await fetch('./tex/folha_'+nome+'.webp',{signal:controle.signal});
      if(!r.ok)throw Error(nome+' '+r.status);
      return r.blob();
    }));
    return dados;
  }catch(e){
    console.warn('Mantendo folhas procedurais:',e.message);
    return null;
  }finally{clearTimeout(timer);}
}
export async function comFotos(dados,desenhar){
  const imagens=[];
  try{
    if(dados){
      try{
        for(const blob of dados)imagens.push(await createImageBitmap(blob));
      }catch(e){
        console.warn('Decodificação das folhas:',e.message);
      }
    }
    const fotos=imagens.length===2?imagens:null;
    return {pixels:desenhar(fotos),fotografico:!!fotos};
  }finally{for(const imagem of imagens)imagem.close();}
}
