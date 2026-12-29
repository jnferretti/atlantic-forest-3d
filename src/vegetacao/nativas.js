// Os códigos originais descrevem o desenho do canteiro. A troca acontece
// antes do atlas, das sombras e do cadastro de instâncias.
export const nativas={
  4:[104,'Jerivá'],16:[16,'Aroeira-vermelha'],18:[18,'Araçazeiro'],19:[19,'Juçara'],
  21:[205,'Cana-do-brejo'],22:[206,'Íris do Quiriri'],23:[207,'Petúnia do Quiriri'],
  25:[201,'Begônia do Monte Crista'],26:[202,'Bromélia · Nidularium'],
  27:[203,'Bromélia · Vriesea'],28:[19,'Juçara'],29:[18,'Araçazeiro']
};
const plantio={
  0:[16,1.22],1:[16,1.06],2:[18,1.25],4:[4,1],5:[19,1],
  6:[29,1],7:[28,1.52],8:[28,1],9:[22,1],10:[25,1],
  11:[23,1],12:[26,1],13:[21,1],14:[21,1.1]
};
export function naturalizar(p){
  if(!p.praca||p.tipoOriginal!=null)return;
  // Faixas de flores baixas com pontos de cor quente e leques verdes.
  // Reusar o ângulo evita deslocar os sorteios dos demais canteiros.
  const troca=p.tipo===11&&p.r<1.22?[27,1.28]
    :p.tipo===10&&p.r<3.5?[23,.86]
    :p.tipo===12&&p.r<3.1?[22,1.1]:plantio[p.tipo];
  if(!troca)return;
  p.tipoOriginal=p.tipo;
  p.tipo=troca[0];
  p.e=(p.e??1)*troca[1];
}

// O atlas tem 32 posições. O perfil de trilha reutiliza três posições
// de ornamentais. O perfil de rio reserva 21–24 para a lavoura.
const trilha={10:25,12:26,14:27};
export function tiposLocais(ambiente){
  if(ambiente==='trilha')return trilha;
  const tipos={};
  for(const t of Object.keys(nativas).map(Number)){
    if(ambiente==='rio'&&t>=21&&t<=24)continue;
    tipos[t]=t;
  }
  return tipos;
}

// Mantém o código de plantio para a câmera, borboletas e demais sistemas.
// O render e o guia consultam a mesma espécie, inclusive na carga tardia.
export function regionalizar(p,ambiente){
  if(p.praca){naturalizar(p);return p.tipo;}
  if(!ambiente)return;
  const t=p.tipo;
  // Mosaicos por trecho, com variação individual sem alterar o RNG da cena.
  const a=Math.floor(p.x/7),b=Math.floor(p.z/7);
  const u=((Math.imul(a,73856093)^Math.imul(b,19349663))>>>0)%101/101;
  const v=Math.abs((p.r??0)*.61803399)%1;
  if(ambiente==='trilha'){
    if(t===11)return 10;
    if(t===8&&v<.24)return 12;
    if(t===20&&u<.32&&v<.32)return 14;
    return;
  }
  if(ambiente==='rio'){
    if(t>=21)return;
    if(t===6&&v<.19)return 26;
    if(t===8)return v<.24?27:28;
    if(t===11||t===10)return 25;
    if(t===12)return 26;
    if(t===13&&v<.36)return 28;
    return nativas[t]?t:undefined;
  }
  // Em terrenos abertos preservar a maior parte do capim e das moitas.
  if(t===9)return v<.16+.18*u?22:undefined;
  if(t===6)return v<.36?29:undefined;
  if(t===10||t===11)return v<.18?27:u<.48?25:23;
  if(t===12)return v<.33?22:26;
  if(t===13)return v<.22?28:21;
  if(t===0||t===1||t===2)return t===2||u<.35?18:16;
  return plantio[t]?.[0]??(nativas[t]?t:undefined);
}
