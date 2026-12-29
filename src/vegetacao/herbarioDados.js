import {colecaoGaruva} from './colecaoGaruva.js';
import {nativas} from './nativas.js';

// As formas juvenis e adultas contam uma única vez. A fonte abaixo explica
// a relação ecológica. O registro municipal permanece em botanica.js.
const nomes=new Map(Object.values(nativas));
function ficha(id,grupo,observar,fauna,ciclo,fonte,url){
  return [id,{nome:nomes.get(id),grupo,observar,fauna,ciclo,fonte,url}];
}

export const fichasHerbario=Object.fromEntries([
  ficha(16,'Árvores',
    'Siga o eixo de uma folha da aroeira. Cada parte menor presa a ele é um folíolo.',
    'Abelhas polinizam as flores da aroeira-vermelha.',
    'Depois que os frutos amadurecem, as aves ajudam a espalhar as sementes.',
    'Embrapa · Guia para recomposição do Cerrado, p. 52',
    'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1146331/1/Guia-para-recomposicao-do-Cerrado.pdf#page=52'),
  ficha(18,'Árvores',
    'Procure duas folhas que nascem uma de frente para a outra no ramo do araçazeiro.',
    'Os araçás suculentos atraem aves que se alimentam da polpa.',
    'Um só araçá pode guardar dezenas de sementes. Cada uma tem a forma de um pequeno feijão.',
    'Rewild Brazil · Psidium cattleyanum',
    'https://www.rewilding-brazil.org/especie/psidium-cattleyanum/'),
  ficha(19,'Palmeiras',
    'Logo abaixo das folhas da juçara, as bases verdes envolvem o tronco.',
    'Tucanos, jacutingas e até antas comem os frutos da juçara.',
    'Quando um animal leva a semente para longe, uma nova juçara pode nascer em outra parte da mata.',
    'Rewild Brazil · Juçara',
    'https://www.rewilding-brazil.org/especie/euterpe-edulis/'),
  ficha(104,'Palmeiras',
    'A folha do jerivá lembra uma pena com folíolos que apontam em várias direções.',
    'O caxinguelê é um esquilo que pode carregar os coquinhos do jerivá ou comer suas sementes.',
    'Se o esquilo deixa a semente inteira pelo caminho, ela pode germinar longe do jerivá.',
    'Embrapa · Espécies arbóreas brasileiras, vol. 2 · Jerivá',
    'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1140835/1/Especies-Arboreas-Brasileiras-vol-2-Jeriva.pdf'),
  ficha(201,'Begônias',
    'Se dobrássemos a folha pela nervura central, um lado ficaria para fora.',
    'Em algumas begônias, abelhas fazem a flor vibrar para soltar o pólen.',
    'Uma mesma begônia pode ter dois tipos de flor. Um produz pólen e o outro pode formar frutos.',
    'Jardim Botânico do Missouri · Begoniaceae',
    'https://www.mobot.org/MOBOT/Research/APWeb/orders/cucurbitalesweb.htm#Begoniaceae'),
  ficha(202,'Bromélias',
    'Olhe no centro da roseta. As folhas coloridas que cercam as flores se chamam brácteas.',
    'Em algumas bromélias, a água entre as folhas abriga larvas de mosquitos.',
    'A larva vive na água antes de virar um mosquito adulto. As bases das folhas podem formar pequenos reservatórios.',
    'Fiocruz · Mosquitos em bromélias de Bauru',
    'https://periodicos.fiocruz.br/pt-br/node/38923'),
  ficha(203,'Bromélias',colecaoGaruva[203].pista,
    'Beija-flores levam pólen de uma flor a outra em Vriesea carinata.',
    'Essa bromélia também pode crescer sobre o tronco de uma árvore. Plantas que usam outras como apoio são chamadas de epífitas.',
    'Prefeitura de São Paulo · Tenondé Porã, p. 47',
    'https://drive.prefeitura.sp.gov.br/cidade/secretarias/upload/meio_ambiente/levantamento_floristico_na_terra_indigena_tenonde_pora_resultados_preliminares.pdf#page=47'),
  ficha(205,'Flores',colecaoGaruva[205].pista,
    'A cana-do-brejo pode ter flores brancas ou rosadas. Em um estudo, as abelhas visitaram mais as brancas.',
    'No mesmo estudo, os beija-flores visitaram as duas cores com a mesma frequência.',
    'Functional Ecology · Cor das flores de Costus arabicus',
    'https://besjournals.onlinelibrary.wiley.com/doi/10.1111/1365-2435.12537'),
  ficha(206,'Flores',colecaoGaruva[206].pista,
    'Duas abelhas que visitam esta íris são Apis mellifera e Plebeia emerina.',
    'A flor oferece pólen. Para haver polinização, os grãos precisam chegar ao estigma, a parte da flor que os recebe.',
    'SEMA-RS · Sisyrinchium palmifolium, p. 38',
    'https://www.sema.rs.gov.br/upload/arquivos/202001/03171026-projeto-tecnico-oriundo-de-obra-de-utilidade-publica-15.pdf#page=38'),
  ficha(207,'Flores',colecaoGaruva[207].pista,
    'As mesmas espécies de abelhas visitam a petúnia do Quiriri e uma parente dela, Petunia guarapuavensis.',
    'A abelha sozinha não revela qual petúnia ela visitou. A forma da flor também ajuda a identificar a planta.',
    'Annals of Botany · Petúnias dos campos de altitude',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC11688538/')
]);
