# Atlantic Forest 3D

> **Botanical review / Revisão botânica** — Six models have revised leaf or flower geometry. Specialist review remains open. Do not use these models for identification. [Revisão e referências das 42 plantas](REVISAO.md). A Flora e Funga do Brasil classifica a samambaia *Nephrolepis cordifolia* como exótica no Brasil. Uma coleta local comprova presença, sem estabelecer origem nativa.

**42 plants from Brazil's Atlantic Forest for Three.js and Blender.** Explore the [virtual botanical garden](https://jnferretti.github.io/atlantic-forest-3d/) in Brazilian Portuguese, download [individual GLBs](modelos/) or use the procedural library. Each model includes textures and attribution. The collection covers 33 trees, two palms and seven understory plants.

**42 plantas da Mata Atlântica brasileira para Three.js e Blender.** Explore o [jardim botânico virtual](https://jnferretti.github.io/atlantic-forest-3d/), baixe os [modelos GLB](modelos/) ou use a biblioteca procedural. São 33 árvores, duas palmeiras e sete plantas do sub-bosque.

[![Árvores da Mata Atlântica — abrir trailer](trailer/capa.jpg)](https://raw.githubusercontent.com/jnferretti/atlantic-forest-3d/main/trailer/arvores.mp4)

**[▶ Trailer / Watch · 21 s · Full HD](https://raw.githubusercontent.com/jnferretti/atlantic-forest-3d/main/trailer/arvores.mp4)** · [Créditos do vídeo](trailer/CREDITOS.md)

## Quick start / Primeiros passos

Use Node.js 26 and npm in a clone of this repository. Execute na raiz do repositório.

```sh
npm ci --ignore-scripts
npm test
npm run build
npm run preview
```

Open the local URL printed by Vite. The generated `site/` is self-contained and works under a subpath. Abra o endereço local exibido pelo Vite. A pasta gerada funciona em hospedagem estática, inclusive em uma subpasta.

```js
import { criarPlanta, especies } from './index.mjs';

const palm = criarPlanta('mata-4', { variante: 1 });
console.log(palm.name, especies.map(e => e.chave));
// scene.add(palm);
```

- `criarPlanta` returns a mesh with vertex colors. For photographs use `await carregarPlanta('mata-4')` in a browser with a Three.js import map or bundler. Serve `texturas/` alongside the module or pass an absolute directory URL ending in a slash as `base`. Dispose of geometry, materials and textures after use.
- `criarGeometria` returns raw generator geometry. The 35 `mata-` profiles support variants 0–4 and detail levels 0–2. Distant levels use custom atlas UVs. The seven `guia-` specimens support variant and level zero. Static GLBs are in metres, Y up, without wind or automatic detail switching.
- Para abrir no Blender, importe um GLB como glTF 2.0. Para usar no navegador, sirva a pasta de texturas junto do módulo. Os perfis de árvore e palmeira aceitam cinco variantes e três níveis de geometria. Os sete estudos do sub-bosque têm uma forma única.

## [Bosque interativo](https://jnferretti.github.io/atlantic-forest-3d/bosque.html) e animação no Three.js

Depois de executar `npm run build`, abra `site/bosque.html` diretamente no navegador para explorar as 20 novas árvores, com vento e três níveis de detalhe. A cena de demonstração usa instâncias para as árvores de fundo. O jardim completo continua em `site/index.html` via `npm run preview`.

```js
import { carregarPlanta, criarVento } from './index.mjs';
const arvore = await carregarPlanta('mata-36', { variante: 2, lod: 1 });
scene.add(arvore);
const vento = criarVento(arvore, { intensidade: 1 });
// Dentro do laço de renderização, com o tempo acumulado em segundos
vento.atualizar(performance.now() / 1000);
// Ao remover a árvore, chame vento.dispose() antes de liberar malha e materiais.
```

Para mata-32 a mata-51, selecione `lod` 0 para inspeção, 1 para distância intermediária ou 2 para o fundo. A aplicação escolhe quando alternar entre os níveis. Reutilize geometria e materiais em InstancedMesh por espécie, variante e nível. O vento opera nos materiais do grupo. Cada GLB é estático e traz a variante 0 detalhada. Para recriar esses 20 arquivos e suas miniaturas, execute `npm run regionais` com ImageMagick e Chromium ou Chrome disponíveis.

As [fichas regionais](src/vegetacao/floraRegional.js) indicam as fontes de Joinville. As dimensões e formas são estimativas artísticas. Cada árvore tem uma [fotografia da espécie](src/vegetacao/fotosRegionais.json) para folhas e ramagens. São 19 observações de grau de pesquisa do iNaturalist e uma exsicata de *Cryptocarya moschata* (RBR 46100) com pigmentação verde reconstruída. A cor é ajustada para compensar a iluminação das fotos. Cada perfil tem casca e relevo próprios. São [12 cascas fotográficas](src/vegetacao/cascasRegionais.json) com registros de grau de pesquisa e oito reconstruções procedurais. Seis delas usam [perfis específicos](casca-sintetica.mjs) com fissuras, lenticelas e manchas de umidade calculadas antes da exportação. Veja a [verificação das cascas](VERIFICACAO-CASCAS.md). A referência do bacupari é um galho. Canela-broto e canela-garuva mantêm os dois perfis procedurais anteriores. Musgos e líquens são incorporados aos mapas. As bromélias ilustrativas e suas raízes só aparecem no nível detalhado, com o material da estrutura. No navegador, `criarVento` também simula a luz transmitida pelo verso das folhas. Esse efeito depende do shader Three.js e não acompanha o GLB estático. O nível próximo tem ramos e folhas individuais. Nos níveis distantes, as ramagens usam recorte alfa. Para reconstruir os mapas e as referências do jardim com ImageMagick, rode `node mapas-regionais.mjs` e `node cascas-regionais.mjs`, depois `npm run regionais` e `npm run build`. Os perfis não passaram por revisão botânica especializada.

## Evidence / Evidências

See [the catalogue](catalogo.mjs) for collection records, regional references and limits. These are artistic reconstructions. A photograph may supply only color or veins. Some municipal documents may restrict access. The models are unsuitable for identifying wild specimens or inferring precise locations.

O [catálogo](catalogo.mjs) distingue coletas municipais, cultivo e referências regionais. As plantas são representações artísticas. Em alguns casos, a foto fornece apenas cor ou nervuras. Alguns documentos municipais podem restringir o acesso. A presença na coleção não confirma ocorrência espontânea em Garuva.

### Texturas procedurais

Com Node.js e ImageMagick 7, gere as cascas do tanheiro e do guapuruvu, seus mapas de relevo e as folhas do jacatirão e da licurana. Para atualizar os modelos e suas miniaturas, execute na raiz do repositório com as dependências instaladas e o Chromium do Playwright disponível.

```sh
node texturas-originais.mjs
node gerar.mjs mata-28 mata-29 mata-30 mata-31
node jardim/miniaturas.mjs mata-28 mata-29 mata-30 mata-31
```

## Licensing / Licenças

Original code is MIT. Original models and educational texts are CC BY 4.0. Third-party materials retain their own licenses. Read the [license guide](LICENSING.md) and [credits by species](CREDITOS.md) before redistributing.

Código próprio sob MIT. Modelos e textos próprios sob CC BY 4.0. Consulte o [guia de licenças](LICENSING.md) e os [créditos por espécie](CREDITOS.md).

Created by / Criação de **Garuva 3D**.
