// A referência municipal descreve uma coleta, cultivo ou observação.
// Nunca usar o táxon de um exemplo como identificação do modelo ou da foto.
const registro=(nivel,taxon,nota,fonte,url)=>({nivel,taxon,nota,fonte,url});
const coleta=(taxon,nota,acervo,id,nivel='municipal')=>
  registro(nivel,taxon,nota,acervo+' · GBIF','https://www.gbif.org/occurrence/'+id);
const exemplo=(taxon,nota,acervo,id)=>coleta(taxon,nota,acervo,id,'exemplo');
const modelo=nota=>({nivel:'modelo',nota});
const jeriva=coleta('Syagrus romanzoffiana','Em 2000, uma amostra de jerivá foi coletada perto da BR-101, em Garuva. Ela foi guardada numa coleção de plantas chamada herbário.','HUCP 12307',1675522369);
const flor=modelo('A vinca da foto inspirou a cor desta flor. Contar cinco pétalas é uma pista, mas muitas flores têm cinco pétalas.');
const heliconia=modelo('A foto mostra uma espécie de helicônia para comparar. Para identificar a da região, precisamos observar também as flores dentro das brácteas.');
export const evidencias={
  205:coleta('Costus arabicus','Uma amostra foi coletada em Garuva em 1973. Esta espécie tem folhas em espiral e flores brancas.','MBM 32388',1095399667),
  206:coleta('Sisyrinchium palmifolium','Nos Campos do Quiriri, em Garuva, uma coleta de 2013 documenta esta planta de folhas estreitas.','UFRGS 181695',1095362734),
  207:coleta('Petunia scheideana','Esta petúnia foi coletada no Alto Quiriri, em Garuva, em 2014.','FURB50082',2996107852),
  '-1':coleta('Nidularium innocentii','A espécie da foto foi coletada em Sol Nascente, em Garuva, em 2009. A roseta sozinha não revela a espécie.','FURB19569',2996113591),
  '-2':coleta('Vriesea carinata','Em 2009, pesquisadores coletaram em Sol Nascente, em Garuva, a espécie que aparece na foto. Outras bromélias também têm folhas em roseta.','FURB20137',2996111528),
  2:coleta('Cecropia glaziovii','Em 1957, Reitz e Klein coletaram esta espécie em Três Barras, Garuva. A foto de comparação mostra outra embaúba.','Reitz e Klein 5763',1449780680),
  4:jeriva,
  6:exemplo('Miconia acutiflora','Uma espécie de Miconia foi coletada na Serra do Quiriri em 2010. A foto mostra outra espécie do mesmo grupo.','FURB29198',2996122445),
  9:exemplo('Danthonia secundiflora','Este capim foi coletado no Alto Quiriri. A touceira modelada e o capim da foto ainda não têm espécie identificada.','UNICAMP 200437',1889187010),
  11:flor,13:heliconia,
  16:coleta('Schinus terebinthifolia','Uma amostra de aroeira-vermelha foi coletada em Garuva, perto da estrada para Guaratuba.','FLOR0007573',2996095249),
  17:{nivel:'regional',taxon:'Eugenia uniflora',nota:'A vizinha Joinville inclui a pitangueira em seu plano de arborização. Esse plano não indica onde ela cresce em Garuva.'},
  18:coleta('Psidium cattleyanum','Em 2009, uma amostra de araçazeiro foi coletada no Monte Crista, em Garuva.','UNIVILLE 906',1087518758),
  19:registro('cultivo','Euterpe edulis','Em Garuva, já cultivaram juçaras entre bananeiras. Você consegue imaginar as folhas das duas plantas lado a lado?','Embrapa · p. 19','https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1191986/1/EmbrapaFlorestas-2026-Documentos413.pdf#page=19'),
  20:exemplo('Nephrolepis cordifolia','Em Sol Nascente, uma samambaia crescia sobre um tronco caído. A foto mostra outra espécie do mesmo grupo.','UFMG 148606',1802866251),
  100:modelo('Árvores de espécies diferentes podem ter a copa larga. Para descobrir qual é, procure detalhes das folhas, flores e frutos.'),
  101:modelo('Os andares de galhos lembram uma sete-copas. Ainda precisamos conferir as folhas e os frutos da árvore da praça.'),
  102:modelo('Uma copa estreita é uma pista sobre a forma da árvore. Precisamos de mais pistas para saber a espécie.'),
  104:jeriva,
  105:registro('exemplo','Archontophoenix alexandrae','Estudantes visitaram uma fazenda que cultivava esta palmeira em Garuva. A palmeira-real de Cuba é outra espécie.','Univille · visita técnica','https://www.univille.edu.br/community/novoportal/VirtualDisk.html/downloadDirect/1271702/Semana-Biologo-2016.pdf#page=70'),
  106:modelo('Uma cerca viva pode ser feita com muitos tipos de arbusto. Ainda não sabemos qual foi usado na praça.'),
  107:registro('exemplo','Livistona chinensis','Esta palmeira foi fotografada em Garuva em 2022. A palmeira-leque mexicana também tem folhas em leque, mas é outra espécie.','Douglas Meyer · iNaturalist','https://www.inaturalist.org/observations/130054154'),
  108:exemplo('Geonoma schottiana','No Monte Crista foi coletada esta palmeira. O porte da palmeira, por si só, não permite identificar a espécie.','JOI004212',2996300603),
  109:modelo('A foto é de uma moreia. Outras moreias também têm flores brancas. Observe as manchas e as partes lilases para comparar.'),
  110:exemplo('Begonia garuvae','Uma begônia do Monte Crista foi guardada com esse nome em um herbário. A begônia da foto é de outra espécie.','HBR 36568',416857848),
  111:flor,
  112:modelo('A foto ilustra um tipo de dracena. Várias dracenas têm folhas estreitas e compridas.'),
  113:heliconia,
  114:modelo('As folhas em leque lembram uma ravenala. Seria preciso examinar mais detalhes da planta da praça para saber a espécie.')
};
export const rotulos={
  municipal:'Espécie registrada em Garuva',cultivo:'Cultivo em Garuva',
  exemplo:'Exemplo de Garuva',regional:'Referência de Joinville',modelo:'Modelo de observação'
};
