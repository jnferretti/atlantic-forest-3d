import {regionais} from './src/vegetacao/regionais.js';
const aviso = ' O material de origem não garante o uso da foto no modelo final.';

export const especies = Object.freeze([
  {
    chave: 'mata-0', nome: 'Figueira', taxon: 'Ficus adhatodifolia',
    perfilMata: 0, idGuia: null, colecionavel: false, nivel: 'regional',
    fonte: 'Plano da Mata Atlântica de Joinville, p. 20', url: 'https://www.joinville.sc.gov.br/wp-content/uploads/2019/04/Plano-Municipal-de-Conserva%C3%A7%C3%A3o-e-Recupera%C3%A7%C3%A3o-da-Mata-Atl%C3%A2ntica-PMMA-2018.pdf#page=20',
    coleta: 'Referência regional de Joinville. Esta fonte não comprova ocorrência em Garuva.',
    observar: 'Compare a largura da copa com a altura do tronco.',
    limites: 'Recorte da folha de uma figueira fotografada em Tijucas, SC. As duas identificações concordam no registro consultado. A textura de casca representa um galho fino.'
  },
  {
    chave: 'mata-2', nome: 'Embaúba', taxon: 'Cecropia glaziovii',
    perfilMata: 2, idGuia: 2, colecionavel: false, nivel: 'regional',
    fonte: 'Diagnóstico da Estrada Bonita, p. 80', url: 'https://intranet.joinville.sc.gov.br/public/prefeituradigital/servicos/anexos/item3_3.pdf#page=80',
    coleta: 'Referência regional de Joinville. Esta fonte não comprova ocorrência em Garuva.',
    observar: 'Siga os lobos da folha até o ponto de encontro das nervuras.',
    limites: 'A textura de C. glaziovii é aplicada nos lóbulos e na versão simplificada da copa. A foto de comparação do guia mostra outra embaúba.'
  },
  {
    chave: 'mata-4', nome: 'Jerivá', taxon: 'Syagrus romanzoffiana',
    perfilMata: 4, idGuia: 104, colecionavel: true, nivel: 'municipal',
    fonte: 'HUCP 12307 · GBIF', url: 'https://www.gbif.org/occurrence/1675522369',
    coleta: 'Coleta municipal em Garuva, BR-101, 20/02/2000.',
    observar: 'Os folíolos da folha pinada apontam em várias direções.',
    limites: 'Folíolo de Syagrus romanzoffiana retificado a partir da parte visível na foto. Na praça e na ficha 104, integra o atlas de copas. A foto de comparação mostra um adulto em Jaguaré, ES. A textura do folíolo vem de outro exemplar jovem. A coleta não informa coordenadas precisas nem se a palmeira era cultivada.'
  },
  {
    chave: 'mata-15', nome: 'Ipê-amarelo-do-brejo', taxon: 'Handroanthus umbellatus',
    perfilMata: 15, idGuia: null, colecionavel: false, nivel: 'regional',
    fonte: 'Plano da Mata Atlântica', url: 'https://www.joinville.sc.gov.br/wp-content/uploads/2019/04/Plano-Municipal-de-Conserva%C3%A7%C3%A3o-e-Recupera%C3%A7%C3%A3o-da-Mata-Atl%C3%A2ntica-PMMA-2018.pdf#page=20',
    coleta: 'Referência regional de Joinville. Esta fonte não comprova ocorrência em Garuva.',
    observar: 'Observe como os folíolos se abrem a partir de um ponto comum.',
    limites: 'Cor de folíolo aplicada à ramagem do ipê, preservando a florada. A foto do folíolo não documenta as flores.'
  },
  {
    chave: 'mata-16', nome: 'Aroeira-vermelha', taxon: 'Schinus terebinthifolia',
    perfilMata: 16, idGuia: 16, colecionavel: true, nivel: 'municipal',
    fonte: 'FLOR0007573 · GBIF', url: 'https://www.gbif.org/occurrence/2996095249',
    coleta: 'Coleta municipal em Garuva, estrada para Guaratuba.',
    observar: 'Os folíolos se prendem ao eixo de uma folha composta.',
    limites: 'Detalhe foliar de Schinus terebinthifolia aplicado aos ramos e folíolos. O detalhe fotográfico dos folíolos é reutilizado nos ramos. Os registros locais têm datas divergentes e não permitem estimar a abundância.'
  },
  {
    chave: 'mata-17', nome: 'Pitangueira', taxon: 'Eugenia uniflora',
    perfilMata: 17, idGuia: 17, colecionavel: false, nivel: 'regional',
    fonte: 'Plano Municipal de Arborização', url: 'https://www.joinville.sc.gov.br/wp-content/uploads/2022/09/Anexos-I-a-V-Plano-Municipal-de-Arborizacao-PMA.pdf#page=8',
    coleta: 'Referência regional de Joinville. Esta fonte não comprova ocorrência em Garuva.',
    observar: 'Procure os pares de folhas opostas ao longo do ramo.',
    limites: 'Detalhe foliar de Eugenia uniflora aplicado aos ramos e folhas individuais. O plano de arborização não localiza exemplares em Garuva.'
  },
  {
    chave: 'mata-18', nome: 'Araçazeiro', taxon: 'Psidium cattleyanum',
    perfilMata: 18, idGuia: 18, colecionavel: true, nivel: 'municipal',
    fonte: 'UNIVILLE 906 · GBIF', url: 'https://www.gbif.org/occurrence/1087518758',
    coleta: 'Coleta municipal no Monte Crista, Garuva, 14/08/2009.',
    observar: 'Compare as nervuras laterais das folhas de um mesmo par.',
    limites: 'Detalhe de Psidium cattleyanum no acervo e nas lâminas. O atlas de base também usa Psidium guajava. O GBIF indexa a coleta sob a grafia Psidium cattleianum.'
  },
  {
    chave: 'mata-19', nome: 'Juçara', taxon: 'Euterpe edulis',
    perfilMata: 19, idGuia: 19, colecionavel: true, nivel: 'cultivo',
    fonte: 'Embrapa · p. 19', url: 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1191986/1/EmbrapaFlorestas-2026-Documentos413.pdf#page=19',
    coleta: 'A Embrapa relata cultivo em consórcio com bananeiras em Garuva.',
    observar: 'Acompanhe a curva das folhas pinadas no alto do estipe.',
    limites: 'A foto da copa de Euterpe edulis fornece apenas um gradiente de cor. As nervuras são simuladas. A densidade do plantio não permite estimar a de uma população silvestre.'
  },
  {
    chave: 'mata-25', nome: 'Guanandi', taxon: 'Calophyllum brasiliense',
    perfilMata: 25, idGuia: null, colecionavel: false, nivel: 'regional',
    fonte: 'Plano da Mata Atlântica', url: 'https://www.joinville.sc.gov.br/wp-content/uploads/2019/04/Plano-Municipal-de-Conserva%C3%A7%C3%A3o-e-Recupera%C3%A7%C3%A3o-da-Mata-Atl%C3%A2ntica-PMMA-2018.pdf#page=20',
    coleta: 'Referência regional de Joinville. Esta fonte não comprova ocorrência em Garuva.',
    observar: 'Procure as nervuras finas e próximas entre si na lâmina.',
    limites: 'Recorte da espécie nas lâminas de primeiro plano do Trilhão. A fonte não mede a abundância nas margens dos rios de Garuva.'
  },
  {
    chave: 'mata-26', nome: 'Ingá', taxon: 'Inga edulis',
    perfilMata: 26, idGuia: null, colecionavel: false, nivel: 'regional',
    fonte: 'Jardim Botânico da Univille', url: 'https://periodicos.univille.br/ABC/article/view/1919',
    coleta: 'Referência regional de Joinville. Esta fonte não comprova ocorrência em Garuva.',
    observar: 'Observe os pares de folíolos ao longo do eixo da folha.',
    limites: 'Recorte da espécie nas lâminas de primeiro plano do Trilhão. A referência do jardim botânico não determina a distribuição nas margens dos rios.'
  },
  {
    chave: 'mata-27', nome: 'Copiúva', taxon: 'Tapirira guianensis',
    perfilMata: 27, idGuia: null, colecionavel: false, nivel: 'regional',
    fonte: 'Plano da Mata Atlântica', url: 'https://www.joinville.sc.gov.br/wp-content/uploads/2019/04/Plano-Municipal-de-Conserva%C3%A7%C3%A3o-e-Recupera%C3%A7%C3%A3o-da-Mata-Atl%C3%A2ntica-PMMA-2018.pdf#page=20',
    coleta: 'Referência regional de Joinville. Esta fonte não comprova ocorrência em Garuva.',
    observar: 'Procure o folíolo terminal na ponta da folha composta.',
    limites: 'Recorte da espécie nas lâminas de primeiro plano do Trilhão. A referência não informa a densidade nas baixadas de Garuva.'
  },
  {
    chave: 'mata-28', nome: 'Tanheiro', taxon: 'Alchornea triplinervia',
    perfilMata: 28, idGuia: null, colecionavel: false, nivel: 'regional',
    fonte: 'Plano de manejo do Morro do Boa Vista', url: 'https://www.joinville.sc.gov.br/wp-content/uploads/2016/07/Plano-de-manejo-da-%C3%81rea-de-Relevante-Interesse-Ecol%C3%B3gico-ARIE-do-Morro-do-Boa-Vista.pdf#page=159',
    coleta: 'Referência regional de Joinville. Esta fonte não comprova ocorrência em Garuva.',
    observar: 'Siga as três nervuras principais a partir da base da folha.',
    limites: 'Textura de casca procedural e folhas com detalhe fotográfico. A referência do Morro do Boa Vista não define a distribuição nas encostas de Garuva.'
  },
  {
    chave: 'mata-29', nome: 'Jacatirão-de-Joinville', taxon: 'Pleroma mutabile',
    perfilMata: 29, idGuia: null, colecionavel: false, nivel: 'regional',
    fonte: 'Ficha de arborização, p. 56', url: 'https://www.joinville.sc.gov.br/public/edital/anexo/7d57bced08b4b53b96e023834f2a1d3f.pdf#page=56',
    coleta: 'Referência regional de Joinville. Esta fonte não comprova ocorrência em Garuva.',
    observar: 'Observe o trajeto das nervuras longitudinais até a ponta da folha.',
    limites: 'Textura foliar procedural com nervuras estilizadas. A ficha de arborização usa o nome Tibouchina mutabilis para o mesmo táxon.'
  },
  {
    chave: 'mata-30', nome: 'Guapuruvu', taxon: 'Schizolobium parahyba',
    perfilMata: 30, idGuia: null, colecionavel: false, nivel: 'regional',
    fonte: 'Diagnóstico da Estrada Bonita', url: 'https://intranet.joinville.sc.gov.br/public/prefeituradigital/servicos/anexos/item3_3.pdf#page=80',
    coleta: 'Referência regional de Joinville. Esta fonte não comprova ocorrência em Garuva.',
    observar: 'Veja como a folha se divide em pinas e cada pina em pequenos folíolos.',
    limites: 'Textura de casca procedural e folhas com detalhe fotográfico. A referência da Estrada Bonita não informa a frequência em clareiras de Garuva.'
  },
  {
    chave: 'mata-31', nome: 'Licurana', taxon: 'Hieronyma alchorneoides',
    perfilMata: 31, idGuia: null, colecionavel: false, nivel: 'regional',
    fonte: 'Jardim Botânico da Univille', url: 'https://periodicos.univille.br/ABC/article/view/1919',
    coleta: 'Referência regional de Joinville. Esta fonte não comprova ocorrência em Garuva.',
    observar: 'Compare o tamanho das lâminas com o comprimento dos pecíolos.',
    limites: 'Textura foliar procedural com nervuras estilizadas. A fonte não mede a abundância nas encostas de Garuva.'
  },
  {
    chave: 'guia-201', nome: 'Begônia do Monte Crista', taxon: 'Begonia garuvae',
    perfilMata: null, idGuia: 201, colecionavel: true, nivel: 'municipal',
    fonte: 'HBR 36568 · GBIF', url: 'https://www.gbif.org/occurrence/416857848',
    coleta: 'Coleta municipal no Monte Crista, Garuva.',
    observar: 'Compare os dois lados da folha e as pontas desiguais da borda.',
    limites: 'Contraste de nervuras do isótipo seco. Cor viva simulada. A coleta não identifica a begônia ornamental do canteiro.'
  },
  {
    chave: 'guia-202', nome: 'Bromélia · Nidularium', taxon: 'Nidularium innocentii',
    perfilMata: null, idGuia: 202, colecionavel: true, nivel: 'municipal',
    fonte: 'FURB19569 · GBIF', url: 'https://www.gbif.org/occurrence/2996113591',
    coleta: 'Coleta municipal em Sol Nascente, Garuva, 2009.',
    observar: 'As brácteas coloridas cercam as flores no centro da roseta.',
    limites: 'Recorte foliar no visor e no passeio em aproximação. O táxon identifica a referência fotográfica e a coleta. A roseta isolada não distingue as espécies de Nidularium.'
  },
  {
    chave: 'guia-203', nome: 'Bromélia · Vriesea', taxon: 'Vriesea carinata',
    perfilMata: null, idGuia: 203, colecionavel: true, nivel: 'municipal',
    fonte: 'FURB20137 · GBIF', url: 'https://www.gbif.org/occurrence/2996111528',
    coleta: 'Coleta municipal em Sol Nascente, Garuva, 2009.',
    observar: 'As brácteas em duas fileiras formam uma espiga achatada.',
    limites: 'Recorte foliar no visor e no passeio em aproximação. O recorte do estudo não identifica as epífitas genéricas da cena.'
  },
  {
    chave: 'guia-204', nome: 'Samambaia de Sol Nascente', taxon: 'Nephrolepis cordifolia',
    perfilMata: null, idGuia: 204, colecionavel: false, nivel: 'municipal',
    fonte: 'UFMG 148606 · GBIF', url: 'https://www.gbif.org/occurrence/1802866251',
    coleta: 'Coleta municipal em Sol Nascente, Garuva, sobre tronco caído, 2009.',
    observar: 'As pinas presas ao mesmo eixo formam uma fronde.',
    limites: 'Fotografia de pina aplicada no modelo de estudo. A coleta comprova presença em Garuva. A Flora e Funga do Brasil classifica a espécie como exótica.'
  },
  {
    chave: 'guia-205', nome: 'Cana-do-brejo', taxon: 'Costus arabicus',
    perfilMata: null, idGuia: 205, colecionavel: true, nivel: 'municipal',
    fonte: 'MBM 32388 · GBIF', url: 'https://www.gbif.org/occurrence/1095399667',
    coleta: 'Coleta municipal em Garuva, 1973.',
    observar: 'Siga a espiral de folhas até a flor branca entre as brácteas verdes.',
    limites: 'Recorte foliar no visor e no passeio em aproximação. A quantidade de plantas no canteiro não representa abundância medida.'
  },
  {
    chave: 'guia-206', nome: 'Íris do Quiriri', taxon: 'Sisyrinchium palmifolium',
    perfilMata: null, idGuia: 206, colecionavel: true, nivel: 'municipal',
    fonte: 'UFRGS 181695 · GBIF', url: 'https://www.gbif.org/occurrence/1095362734',
    coleta: 'Coleta municipal nos Campos do Quiriri, Garuva, 2013.',
    observar: 'Conte as seis tépalas amarelas e procure o leque de folhas na base.',
    limites: 'Recorte foliar no visor e no passeio em aproximação. A coleta em campo não demonstra ocorrência em mata fechada.'
  },
  {
    chave: 'guia-207', nome: 'Petúnia do Quiriri', taxon: 'Petunia scheideana',
    perfilMata: null, idGuia: 207, colecionavel: true, nivel: 'municipal',
    fonte: 'FURB50082 · GBIF', url: 'https://www.gbif.org/occurrence/2996107852',
    coleta: 'Coleta municipal no Alto Quiriri, Garuva, 2014.',
    observar: 'Observe os cinco lobos na borda da corola em funil.',
    limites: 'Amostra de cor da espécie. Nervuras simuladas. O canteiro não reproduz o local da coleta.'
  },
  ...regionais
].map(ficha => Object.freeze({...ficha, limites: /^mata-(28|29|30|31)$/.test(ficha.chave) ? ficha.limites : ficha.limites + aviso})));
