// Execute antes da exportação. Cada GLB pode circular separado do catálogo,
// por isso a sua própria seção inclui os créditos completos das texturas.
import { readFileSync, writeFileSync } from 'node:fs';
import { referenciasCasca } from './src/vegetacao/referenciasCasca.js';
import { regionais } from './src/vegetacao/regionais.js';

const titulo = '## Árvores regionais com texturas individuais';
const proxima = '## Código e geometria';
const creditos = readFileSync('CREDITOS.md', 'utf8');
const guia = readFileSync('LICENSING.md', 'utf8');
const fim = creditos.indexOf(proxima);
if (fim < 0) throw Error('Seção de geometria ausente em CREDITOS.md');
const inicio = creditos.slice(0, fim).split(titulo)[0].trimEnd();
const originais = new Map([...inicio.matchAll(/^### ((?:mata|guia)-\d+) · (.+)$/gm)]
  .map(([cabecalho, chave, taxon]) => [chave, {
    taxon, linhas: inicio.split(cabecalho)[1].split('\n##')[0].split('\n')
  }]));

const secoes = regionais.map(({ chave, perfilMata, taxon, fotoCasca, foto }) => {
  const ref=referenciasCasca[perfilMata];
  const casca=fotoCasca
    ? '[Foto de casca]('+fotoCasca.imagem+') · '+fotoCasca.autor+' · ['+fotoCasca.licenca+'](https://creativecommons.org/licenses/by/4.0/) · [iNaturalist]('+fotoCasca.url+') · '+(fotoCasca.grau==='research'?'grau de pesquisa':'identificação pendente')+(fotoCasca.ressalva?' · '+fotoCasca.ressalva.slice(0,-1):'')+(chave==='mata-37'?' · galho':'')
    : ref ? 'Casca procedural sem imagem incorporada. Referência morfológica · ['+ref.fonte+']('+ref.url+')'
    : chave==='mata-35'?'Reconstrução artística segundo a descrição do [JBRJ](https://www.gov.br/jbrj/pt-br/centrais-de-conteudo/publicacoes/ebook_guia-tingua-1.pdf#page=31)':'Reconstrução artística sem foto de casca';
  return [
    '### ' + chave + ' · ' + taxon,
    '- `' + chave + '.webp` · ['+foto.taxon+']('+foto.url+') · '+foto.autor+' · ['+foto.licenca+'](https://creativecommons.org/'+(foto.licenca.startsWith('CC0')?'publicdomain/zero/1.0/':'licenses/by/4.0/')+') · [Fotografia]('+foto.imagem+'). Projeção UV, ajuste de iluminação e cor, conversão WebP e PNG por Garuva 3D.'+(chave==='mata-35'?' Verde reconstruído a partir da exsicata RBR 46100.':''),
    'A mesma foto origina a ramagem dos níveis distantes e a imagem de comparação redimensionada no jardim.',
    '- `'+chave+'-casca.webp` e `'+chave+'-normal.webp` · '+casca+'. Projeção, ajuste de cor, relevo, musgos e líquens procedurais por Garuva 3D.'
  ].join('\n\n');
});

const total = originais.size + regionais.length;
const atualizado = inicio.replace('Os 50 arquivos em', 'Há 20 mapas foliares e 20 ramagens derivados de novas fotografias. Os 50 arquivos originais em').replace(/créditos das \d+ espécies/, 'créditos das ' + total + ' espécies');
const nota = [
  titulo,
  'As ' + regionais.length + ' árvores desta seção usam folhas fotografadas por espécie e cascas individuais. Ao distribuir um GLB ou uma miniatura, inclua a seção correspondente de [CREDITOS.md](CREDITOS.md), com os autores, as alterações e as licenças das imagens. A geometria original de Garuva 3D segue [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).',
  'As fichas de crédito distinguem reconstruções procedurais e registros em grau de pesquisa.'
].join('\n\n');
writeFileSync('CREDITOS.md', [atualizado, titulo, ...secoes, creditos.slice(fim)].join('\n\n'));
const trecho = /## Árvores regionais com texturas individuais[\s\S]*?(?=\n## |$)/;
writeFileSync('LICENSING.md', trecho.test(guia)
  ? guia.replace(trecho, nota + '\n')
  : guia.trimEnd() + '\n\n' + nota + '\n');

const arquivo='manifesto-recursos.json';
const manifesto=JSON.parse(readFileSync(arquivo));
const {createHash}=await import('node:crypto');
manifesto.arquivos=manifesto.arquivos.filter(a=>!regionais.some(e=>e.chave===a.chave));
for(const {chave,foto,fotoCasca,perfilMata} of regionais)for(const tipo of ['folha','ramagem','casca','normal']){
  const arquivo='texturas/'+chave+(tipo==='folha'?'':'-'+tipo)+'.webp',bytes=readFileSync(arquivo);
  manifesto.arquivos.push({chave,tipo,arquivo,origem:['folha','ramagem'].includes(tipo)?foto.imagem:fotoCasca?.imagem??(referenciasCasca[perfilMata]?'casca-sintetica.mjs':'cascas-regionais.mjs'),bytes:bytes.length,
    sha256:createHash('sha256').update(bytes).digest('hex')});
}
writeFileSync(arquivo,JSON.stringify(manifesto,null,2)+'\n');
