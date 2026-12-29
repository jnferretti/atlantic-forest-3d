import cascas from './cascasRegionais.json' with {type:'json'};
import fotos from './fotosRegionais.json' with {type:'json'};
import {floraRegional} from './floraRegional.js';

// Direção de arte em metros para exemplares de porte intermediário.
// Altura, raios da copa (horizontal e vertical), raio do tronco,
// galhos principais, casca, lâmina (mín., máx., largura, disposição, bojo).
const formas = {
  32:[ 17,5.8,5.4,.37,15,0x928472,[.12,.23,.50,'alterna',.18]],
  33:[12,4.8,3.8,.22,12,0xb2a293,[.09,.18,.63,'alterna',-.24]],
  34:[19,5.1,6.2,.36,15,0x74695c,[.07,.14,.37,'alterna',.08]],
  35:[16,5.3,5.1,.29,14,0x998271,[.08,.16,.43,'alterna',.03]],
  36:[20,4.4,6.9,.34,16,0x877467,[.13,.24,.29,'alterna',-.15]],
  37:[7,2.6,2.7,.14,11,0x867565,[.08,.16,.44,'oposta',.19]],
  38:[6,2.4,2.2,.105,9,0xa0947a,[.06,.14,.39,'alterna',.25]],
  39:[15,3.7,5.3,.24,12,0x827460,[.07,.15,.26,'alterna',-.12]],
  40:[14,4.9,4.6,.24,13,0x786751,[.10,.20,.37,'oposta',-.08]],
  41:[13,3.4,4.5,.19,11,0x9c8875,[.09,.16,.32,'alterna',.15]],
  42:[16,4.5,5.8,.28,14,0xa69d8d,[.15,.27,.5,'alterna',.31]],
  43:[11,3.9,3.4,.18,11,0x90877c,[.06,.12,.47,'alterna',.18]],
  44:[8,3.1,2.7,.13,10,0xc39d79,[.04,.09,.45,'oposta',-.12]],
  45:[15,6.2,4.3,.4,16,0x978b77,[.08,.17,.71,'alterna',-.29]],
  46:[10,4.3,3.4,.18,12,0x9e907d,[.06,.15,.48,'oposta',.28]],
  47:[6.8,3.2,2.4,.16,10,0xa49e8f,[.07,.14,.62,'oposta',.45]],
  48:[9,3.3,3.1,.15,10,0x78604d,[.06,.13,.36,'oposta',.14]],
  49:[8.5,2.7,3.3,.14,9,0x9c8f82,[.07,.14,.35,'alterna',.2]],
  50:[18,5.6,4.6,.32,14,0x897867,[.06,.13,.42,'alterna',.26]],
  51:[17,4.7,5.3,.28,13,0x817260,[.09,.18,.29,'alterna',-.08]]
};
export const regionais = floraRegional.map(ficha=>{
  const i=ficha.perfilMata;
  const [H,a,b,rt,nP,casca,lamina]=formas[i];
  const fotoCasca=cascas[i];
  const origem=!fotoCasca?'Casca procedural, sem pixels de fotografias.':(i===37?'Casca de galho. ':'Casca fotográfica. ')+
    (fotoCasca.grau==='research'?'Registro em grau de pesquisa.':'Identificação ainda não confirmada no iNaturalist.');
  return {...ficha,fotoCasca,foto:fotos[i],chave:'mata-'+i,base:i,H,a,b,rt,nP,casca,lamina,
    idGuia:null,colecionavel:false,nivel:'regional',
    limites:'Folha de '+ficha.taxon+' · '+fotos[i].autor+'. '+(i===35?'Exsicata com verde reconstruído. ':'')+'Porte e escala foliar aproximados. '+origem+(fotoCasca?.ressalva?' '+fotoCasca.ressalva:'')};
});
