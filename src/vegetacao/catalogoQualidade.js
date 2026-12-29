import {regionais} from './regionais.js';
import {evidencias} from './botanica.js';
import {colecaoGaruva} from './colecaoGaruva.js';
import {fichasHerbario} from './herbarioDados.js';

// Documentos de referência de Joinville.
const documentos={
  plano:'https://www.joinville.sc.gov.br/wp-content/uploads/2019/04/Plano-Municipal-de-Conserva%C3%A7%C3%A3o-e-Recupera%C3%A7%C3%A3o-da-Mata-Atl%C3%A2ntica-PMMA-2018.pdf#page=20',
  estrada:'https://intranet.joinville.sc.gov.br/public/prefeituradigital/servicos/anexos/item3_3.pdf#page=80',
  pma:'https://www.joinville.sc.gov.br/wp-content/uploads/2022/09/Anexos-I-a-V-Plano-Municipal-de-Arborizacao-PMA.pdf#page=8',
  univille:'https://periodicos.univille.br/ABC/article/view/1919',
  boa:'https://www.joinville.sc.gov.br/wp-content/uploads/2016/07/Plano-de-manejo-da-%C3%81rea-de-Relevante-Interesse-Ecol%C3%B3gico-ARIE-do-Morro-do-Boa-Vista.pdf#page=159',
  jac:'https://www.joinville.sc.gov.br/public/edital/anexo/7d57bced08b4b53b96e023834f2a1d3f.pdf#page=56',
};

function regional(perfilMata,nome,taxon,fonte,url,idGuia=null){
  return {chave:'mata-'+perfilMata,nome,taxon,perfilMata,idGuia,colecionavel:false,fonte,url,nivel:'regional'};
}

function registro(idGuia,perfilMata=null){
  const local=colecaoGaruva[idGuia];
  const {taxon,fonte,url,nivel}=evidencias[local?.base??idGuia];
  // Nos estudos locais 201 e 204, a coleta identifica a espécie estudada.
  // O nível "exemplo" vale para o modelo genérico usado na comparação.
  return {
    chave:perfilMata===null?'guia-'+idGuia:'mata-'+perfilMata,
    nome:local?.nome??fichasHerbario[idGuia].nome,taxon,perfilMata,idGuia,
    colecionavel:Object.hasOwn(fichasHerbario,idGuia),fonte,url,
    nivel:local&&nivel==='exemplo'?'municipal':nivel
  };
}

export const catalogoQualidade=[
  ...regionais,
  regional(0,'Figueira','Ficus adhatodifolia','Plano da Mata Atlântica de Joinville, p. 20',documentos.plano),
  regional(2,'Embaúba','Cecropia glaziovii','Diagnóstico da Estrada Bonita, p. 80',documentos.estrada,2),
  registro(104,4),
  regional(15,'Ipê-amarelo-do-brejo','Handroanthus umbellatus','Plano da Mata Atlântica',documentos.plano),
  registro(16,16),
  regional(17,'Pitangueira',evidencias[17].taxon,'Plano Municipal de Arborização',documentos.pma,17),
  registro(18,18),
  registro(19,19),
  regional(25,'Guanandi','Calophyllum brasiliense','Plano da Mata Atlântica',documentos.plano),
  regional(26,'Ingá','Inga edulis','Jardim Botânico da Univille',documentos.univille),
  regional(27,'Copiúva','Tapirira guianensis','Plano da Mata Atlântica',documentos.plano),
  regional(28,'Tanheiro','Alchornea triplinervia','Plano de manejo do Morro do Boa Vista',documentos.boa),
  regional(29,'Jacatirão-de-Joinville','Pleroma mutabile','Ficha de arborização, p. 56',documentos.jac),
  regional(30,'Guapuruvu','Schizolobium parahyba','Diagnóstico da Estrada Bonita',documentos.estrada),
  regional(31,'Licurana','Hieronyma alchorneoides','Jardim Botânico da Univille',documentos.univille),
  ...Object.keys(colecaoGaruva).map(id=>registro(Number(id)))
];
