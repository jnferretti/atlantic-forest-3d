// Táxons e registros: src/vegetacao/catalogoQualidade.js e botanica.js.
// Folhas e troncos: src/vegetacao/CREDITOS.md e modelosMata.js.
// As referências por espécie de src/vegetacao/herbarioDados.js sustentam
// as interações de 16, 18, 19, 104 (mata-4), 203 e 205–207.
// Para 201–204, ver também colecaoGaruva.js.
import {regionais} from '../src/vegetacao/regionais.js';

export const fichas = {
  ...Object.fromEntries(regionais.map(({chave,familia,observar,curiosidade})=>
    [chave,{familia,forma:'Árvore',observar,curiosidade}]
  )),
  // UFMG, Ficus adhatodifolia e Tetrapus, https://repositorio.ufmg.br/bitstreams/d35bcadd-6847-4ffe-800a-1ede0e04e669/download
  'mata-0': {
    familia: 'Moraceae',
    forma: 'Árvore de copa larga',
    observar: 'Comece junto ao chão. Veja como a base do tronco se abre em grandes dobras que parecem paredes.',
    curiosidade: 'As flores da figueira ficam escondidas dentro do figo. Uma vespinha entra por uma abertura minúscula e leva pólen até elas.'
  },
  // UFSC, https://derepenteextraordinaria.ufsc.br/paginas/menu/embauba.html
  'mata-2': {
    familia: 'Urticaceae',
    forma: 'Árvore de folhas palmadas',
    observar: 'Abra bem os dedos e compare sua mão com uma folha. Quantas pontas saem do centro?',
    curiosidade: 'Formigas podem morar no caule oco da embaúba. Elas defendem a planta de insetos que comem suas folhas.'
  },
  // https://www.arvoresdobiomacerrado.com.br/site/2017/06/05/handroanthus-umbellatus-sond-mattos/
  'mata-15': {
    familia: 'Bignoniaceae',
    forma: 'Árvore de flores amarelas',
    observar: 'Procure os grupos de flores amarelas na copa. Em que parte dos galhos eles aparecem?',
    curiosidade: 'Por dentro, as flores amarelas têm marcas vermelhas que indicam o caminho até o néctar.'
  },
  // GBIF 2996095249
  'mata-16': {
    familia: 'Anacardiaceae',
    forma: 'Árvore de folhas compostas',
    observar: 'Aproxime a copa e siga o eixo de uma folha. Cada parte menor presa a ele é um folíolo.',
    curiosidade: 'Abelhas polinizam as flores da aroeira. Quando os frutos amadurecem, as aves ajudam a espalhar as sementes.',
    local: 'Garuva, estrada para Guaratuba.'
  },
  // GBIF 1675522369
  'mata-4': {
    familia: 'Arecaceae',
    forma: 'Palmeira de folhas em forma de pena',
    observar: 'Gire a copa e olhe uma folha de lado. Veja como os folíolos apontam em várias direções.',
    curiosidade: 'O caxinguelê é um esquilo que leva os coquinhos do jerivá. Uma semente que ele deixa inteira pode brotar longe da palmeira.',
    local: 'Garuva, BR-101.'
  },
  // GBIF 2996113591
  'guia-202': {
    familia: 'Bromeliaceae',
    forma: 'Bromélia de folhas em roseta',
    observar: 'Veja a roseta de cima. Aproxime o centro e procure as pequenas flores entre as partes coloridas.',
    curiosidade: 'As peças coloridas que cercam as flores são folhas modificadas chamadas brácteas.',
    local: 'Sol Nascente, Garuva.'
  },
  // ESALQ, https://www.esalq.usp.br/trilhas/fruti/fr23.htm e https://educacao.curitiba.pr.gov.br/conteudo/pitangueira/12864
  'mata-17': {
    familia: 'Myrtaceae',
    forma: 'Árvore de folhas ovais',
    observar: 'Escolha uma folha e siga a borda com os olhos. Veja como ela se estreita perto da ponta.',
    curiosidade: 'A pitanga tem sulcos que lembram os gomos de uma abóbora em miniatura. Seus frutos atraem aves.'
  },
  // HerbarioDados, ficha 18, Rewild Brazil.
  'mata-18': {
    familia: 'Myrtaceae',
    forma: 'Árvore de folhas em pares',
    observar: 'Siga um ramo do araçazeiro. Procure duas folhas que nascem uma de frente para a outra.',
    curiosidade: 'As aves comem a polpa do araçá. Dentro de um único fruto podem caber dezenas de sementes em forma de feijão.'
  },
  // HerbarioDados, ficha 19, Rewild Brazil.
  'mata-19': {
    familia: 'Arecaceae',
    forma: 'Palmeira de tronco fino',
    observar: 'Suba pelo tronco até a copa. A faixa verde logo abaixo das folhas é formada pelas bases delas.',
    curiosidade: 'Tucanos, jacutingas e até antas comem os frutos da juçara. Esses animais podem levar as sementes para longe.'
  },
  // UFLA, Florestas inundáveis, p. 91, https://repositorio.ufla.br/bitstreams/6cd5bf47-6146-4c1a-b330-4d1182a95dc8/download
  'mata-25': {
    familia: 'Calophyllaceae',
    forma: 'Árvore de folhas com nervuras finas',
    observar: 'Olhe uma folha de perto. As linhas que saem da nervura do meio ficam lado a lado, como os dentes de um pente.',
    curiosidade: 'O guanandi consegue crescer em matas onde a água cobre o chão durante parte do ano.'
  },
  // https://www.esalq.usp.br/d-plant/node/1820 e https://coloradodooeste.ro.gov.br/inga-edulis-mart/
  'mata-26': {
    familia: 'Fabaceae',
    forma: 'Árvore de folhas compostas',
    observar: 'Siga o eixo de uma folha de ingá. Compare o tamanho dos folíolos da base com os da ponta.',
    curiosidade: 'A vagem do ingá pode chegar a um metro de comprimento. Lá dentro, uma polpa branca e macia envolve cada semente escura.'
  },
  // Serviço Florestal Brasileiro, https://snif.florestal.gov.br/images/arv_sfb/especie_58.pdf
  'mata-27': {
    familia: 'Anacardiaceae',
    forma: 'Árvore de folhas compostas',
    observar: 'Procure as partes menores de uma folha, chamadas folíolos. Veja como elas se distribuem ao longo de uma haste.',
    curiosidade: 'As aves comem os frutinhos da copiúva e espalham suas sementes pela mata.'
  },
  // Embrapa, https://ainfo.cnptia.embrapa.br/digital/bitstream/doc/1157385/1/Guia-de-mudas-Livro-Cpact.pdf#page=58
  'mata-28': {
    familia: 'Euphorbiaceae',
    forma: 'Árvore de folhas largas',
    observar: 'Comece na base de uma folha e procure três nervuras compridas. Para onde vai cada uma?',
    curiosidade: 'Entre essas nervuras, bem perto do cabinho da folha, o tanheiro pode ter de duas a quatro glândulas minúsculas.'
  },
  // Melastomataceae, p. 76, https://www.clickideia.com.br/sg/conteudos/conteudo/uploads/fonte/03l00044.pdf#page=76
  'mata-29': {
    familia: 'Melastomataceae',
    forma: 'Árvore de flores que mudam de cor',
    observar: 'Acompanhe as nervuras compridas de uma folha. Veja como elas se curvam em direção à ponta.',
    curiosidade: 'As flores abrem brancas e vão ficando rosadas e depois roxas. Por isso, uma só árvore pode ter flores de várias cores ao mesmo tempo.'
  },
  // Flora do Brasil 2020, https://monografiasfloradobrasil.jbrj.gov.br/schizolobium.pdf#page=3
  'mata-30': {
    familia: 'Fabaceae',
    forma: 'Árvore de folhas muito divididas',
    observar: 'Siga o eixo da folha até uma das divisões laterais, chamadas pinas. Cada pina tem duas fileiras de foliólulos.',
    curiosidade: 'Cada fruto do guapuruvu guarda uma única semente, envolvida por uma camada fina como papel.'
  },
  // Kew, POWO 350066-1 e https://osa-arboretum.org/plant/hieronyma-alchorneoides/
  'mata-31': {
    familia: 'Phyllanthaceae',
    forma: 'Árvore de raízes largas na base',
    observar: 'Gire a árvore e veja onde o tronco encontra o chão. As raízes que parecem paredes são chamadas de sapopemas.',
    curiosidade: 'Quando os frutos da licurana amadurecem, ficam roxos. Aves e macacos se alimentam deles.'
  },
  // Erva é o grupo do jardim. Flora do Brasil 2020, Begoniaceae, p. 123, descreve um subarbusto.
  'guia-201': {
    familia: 'Begoniaceae',
    forma: 'Subarbusto de folhas assimétricas',
    observar: 'Imagine dobrar uma folha pela nervura do meio. Qual dos lados sobraria para fora?',
    curiosidade: 'Essa begônia é um pequeno arbusto chamado subarbusto. Na natureza, só é conhecida em Santa Catarina.'
  },
  // Prefeitura de São Paulo, Tenondé Porã, p. 47.
  'guia-203': {
    familia: 'Bromeliaceae',
    forma: 'Bromélia de espiga achatada',
    observar: 'Gire a espiga de frente e de lado. As peças coloridas se encaixam em duas fileiras, deixando a espiga achatada.',
    curiosidade: 'Beija-flores levam pólen de uma flor a outra dessa bromélia. Ela pode crescer apoiada no tronco de uma árvore.'
  },
  // Flora de Oaxaca (NYBG) e UF/IFAS.
  'guia-204': {
    familia: 'Nephrolepidaceae',
    forma: 'Samambaia de folhas divididas',
    observar: 'Escolha uma folha comprida e conte as partes que ficam de um lado do eixo. Cada uma se chama pina.',
    curiosidade: 'Debaixo de algumas folhas aparecem pontinhos chamados soros. Ali se formam os esporos, que ajudam a samambaia a se reproduzir.'
  },
  // Functional Ecology, https://doi.org/10.1111/1365-2435.12537
  'guia-205': {
    familia: 'Costaceae',
    forma: 'Erva de folhas em espiral',
    observar: 'Procure a flor branca entre as brácteas verdes da espiga. Siga a espiral de folhas até a base do caule.',
    curiosidade: 'A cana-do-brejo pode ter flores brancas ou rosadas. Em um estudo, as abelhas visitaram mais as brancas.'
  },
  // SEMA-RS, ficha de Sisyrinchium palmifolium, p. 38.
  'guia-206': {
    familia: 'Iridaceae',
    forma: 'Erva de folhas em leque',
    observar: 'Veja como as folhas se abrem em leque na base. Agora conte as seis partes amarelas de uma flor.',
    curiosidade: 'As seis partes coloridas se chamam tépalas. As abelhas visitam a flor para colher pólen.'
  },
  // Annals of Botany, https://pmc.ncbi.nlm.nih.gov/articles/PMC11688538/
  'guia-207': {
    familia: 'Solanaceae',
    forma: 'Erva de flores em funil',
    observar: 'Olhe a flor de lado para ver o funil. Depois olhe de frente e conte as cinco divisões da borda.',
    curiosidade: 'As mesmas espécies de abelhas visitam esta petúnia e uma parente dela, a Petunia guarapuavensis.'
  }
};
