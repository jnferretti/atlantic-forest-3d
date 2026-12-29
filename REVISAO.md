# Revisão botânica dos modelos

Estes modelos servem para explorar a forma das plantas. A revisão compara reconstruções digitais com descrições e registros fotográficos. Ainda falta a validação por especialistas. Para identificar uma planta de campo, consulte uma chave botânica e um herbário.

## As 20 árvores regionais

Os perfis de `mata-32` a `mata-51` usam [referências regionais de Joinville](src/vegetacao/floraRegional.js). O porte e as dimensões das folhas são estimativas. As imagens de comparação, os autores e os termos de uso estão nos [créditos](CREDITOS.md#árvores-regionais-com-texturas-individuais).

- Seis fotos de casca aguardam confirmação da identificação no iNaturalist (`mata-33`, `mata-39`, `mata-43`, `mata-44`, `mata-45` e `mata-49`). O jardim e o bosque sinalizam esses casos.
- Os modelos `mata-35` e `mata-40` usam cascas reconstruídas. No primeiro, o verde da folha também foi reconstruído a partir de uma amostra de herbário. A referência para a casca de `mata-37` mostra um galho.
- As 12 fotos de casca restantes têm identificação em grau de pesquisa, incluindo a nova [referência da clúsia em Florianópolis](https://www.inaturalist.org/observations/245652244). Esse status se refere à observação fotográfica. A validação dos modelos por especialistas continua aberta.

Consulte a [verificação das cascas](VERIFICACAO-CASCAS.md) para conferir as fontes e as ressalvas de cada revisão.

## As 22 plantas iniciais

| Modelo | O que mudou na versão detalhada |
|---|---|
| Guapuruvu | A folha se divide em pinas, cada uma com pares de foliólulos. |
| Ingá | A raque tem alas e termina em um par de folíolos. |
| Tanheiro | As folhas se alternam. As lâminas de maior detalhe mostram dentes e três nervuras basais. |
| Embaúba | Nove lóbulos arredondados compartilham a região central. |
| Begônia do Monte Crista | Lâmina estreita, assimétrica, com margem serreada. |
| Cana-do-brejo | A espiga tem brácteas verdes e a flor tem labelo branco. |

A revisão também inclui a disposição dos folíolos do jerivá, flores do jacatirão, petúnia e ipê, frutos e bases de troncos. A densidade das copas, a contagem de foliólulos e as nervuras são aproximações. Ramos secundários usam menos faces. O contraste das nervuras finas do guanandi foi realçado na fotografia, sem adicionar faces à malha. A corola de cinco lobos do ipê aparece no GLB. Os níveis de detalhe para visualização à distância simplificam essas formas.

## Limites das referências

- **Samambaia** — A monografia de 2020 descreve *Nephrolepis cordifolia* como nativa. A base atual do Jardim Botânico do Rio de Janeiro a classifica como exótica. A coleta em Garuva documenta presença.
- **Figueira** — A folha e o galho vêm de [uma observação em Tijucas, SC](https://www.inaturalist.org/observations/375698848) com duas identificações concordantes na consulta. A textura de um galho fino é uma aproximação para o tronco adulto.
- **Jerivá** — A ficha permite comparar o modelo com [um exemplar adulto de Jaguaré, ES](https://www.inaturalist.org/observations/375985087). O recorte do folíolo continua vindo da foto de um exemplar jovem.
- **Jacatirão** — A ocorrência regional é documentada por coletas. A semelhança com *Pleroma raddianum* exige cautela.

## Uso em tempo real

O GLB detalhado do guapuruvu tem 98.058 triângulos. Para cenas com muitas árvores, use os níveis de detalhe da biblioteca e reserve os GLBs para observação próxima. O custo depende da cena e do aparelho.

## Fontes para conferir as formas

As referências abaixo servem para consulta. Consulte [os créditos](CREDITOS.md) para saber quais imagens foram incorporadas aos modelos.

| Espécie | Descrições consultadas |
|---|---|
| *Ficus adhatodifolia* | [JBRJ, p. 142](https://monografiasfloradobrasil.jbrj.gov.br/moraceae.pdf#page=142) · [Flora de São Bento do Sul](https://sites.google.com/site/florasbs/moraceae/ficus-3) |
| *Cecropia glaziovii* | [JBRJ, p. 30](https://monografiasfloradobrasil.jbrj.gov.br/urticaceae.pdf#page=30) · [*C. pachystachya*, p. 55](https://monografiasfloradobrasil.jbrj.gov.br/urticaceae.pdf#page=55) · [Flora de São Bento do Sul](https://sites.google.com/site/florasbs/urticaceae/cecropia) |
| *Syagrus romanzoffiana* | [JBRJ, p. 887](https://monografiasfloradobrasil.jbrj.gov.br/arecaceae.pdf#page=887) · [Flora de São Bento do Sul](https://sites.google.com/site/florasbs/arecaceae/syagrus) |
| *Handroanthus umbellatus* | [JBRJ, p. 371](https://monografiasfloradobrasil.jbrj.gov.br/bignoniaceae.pdf#page=371) · [*H. chrysotrichus*, p. 348](https://monografiasfloradobrasil.jbrj.gov.br/bignoniaceae.pdf#page=348) |
| *Schinus terebinthifolia* | [JBRJ, p. 98](https://monografiasfloradobrasil.jbrj.gov.br/anacardiaceae.pdf#page=98) · [Silva-Luz, USP, PDF p. 42](https://teses.usp.br/teses/disponiveis/41/41132/tde-27042012-123436/publico/Cintia_Luz.pdf#page=42) |
| *Eugenia uniflora* | [JBRJ, p. 807–808](https://monografiasfloradobrasil.jbrj.gov.br/myrtaceae.pdf#page=807) |
| *Psidium cattleyanum* | [JBRJ, p. 1759](https://monografiasfloradobrasil.jbrj.gov.br/myrtaceae.pdf#page=1759) · [Flora de São Bento do Sul](https://sites.google.com/site/florasbs/myrtaceae/psidium-3) |
| *Euterpe edulis* | [JBRJ, p. 461](https://monografiasfloradobrasil.jbrj.gov.br/arecaceae.pdf#page=461) · [Flora de São Bento do Sul](https://sites.google.com/site/florasbs/arecaceae/euterpe) |
| *Calophyllum brasiliense* | [JBRJ, p. 5; chave na p. 3](https://monografiasfloradobrasil.jbrj.gov.br/calophyllaceae.pdf#page=5) |
| *Inga edulis* | [JBRJ, p. 56](https://monografiasfloradobrasil.jbrj.gov.br/inga.pdf#page=56) · [*I. vera*, p. 173](https://monografiasfloradobrasil.jbrj.gov.br/inga.pdf#page=173) · [Tratamento no Zenodo](https://zenodo.org/records/11121516) (paripinada e medidas) |
| *Tapirira guianensis* | [JBRJ, p. 130](https://monografiasfloradobrasil.jbrj.gov.br/anacardiaceae.pdf#page=130) · [Silva-Luz, USP, PDF p. 50](https://teses.usp.br/teses/disponiveis/41/41132/tde-27042012-123436/publico/Cintia_Luz.pdf#page=50) |
| *Alchornea triplinervia* | [JBRJ, p. 124](https://monografiasfloradobrasil.jbrj.gov.br/euphorbiaceae.pdf#page=124) · [Embrapa, Circular 99, p. 2](https://www.infoteca.cnptia.embrapa.br/bitstream/doc/287320/1/circtec99.pdf#page=2) |
| *Pleroma mutabile* | [JBRJ, p. 2726](https://monografiasfloradobrasil.jbrj.gov.br/melastomataceae.pdf#page=2726) · [*P. raddianum*, p. 2742](https://monografiasfloradobrasil.jbrj.gov.br/melastomataceae.pdf#page=2742) · [Base atual](https://servicos.jbrj.gov.br/v2/flora/taxon/Pleroma%20mutabile) · [Ficha de Joinville, p. 56](https://www.joinville.sc.gov.br/public/edital/anexo/7d57bced08b4b53b96e023834f2a1d3f.pdf#page=56) |
| *Schizolobium parahyba* | [JBRJ, p. 3](https://monografiasfloradobrasil.jbrj.gov.br/schizolobium.pdf#page=3) · [Embrapa, Circular 104](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/314147/1/circtec104.pdf) |
| *Hieronyma alchorneoides* | [JBRJ, p. 46–47](https://monografiasfloradobrasil.jbrj.gov.br/phyllanthaceae.pdf#page=46) · [Embrapa, Licurana, p. 5](https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1136640/1/Especies-Arboreas-Brasileiras-vol-3-Licurana.pdf#page=5) |
| *Begonia garuvae* | [Jaramillo Villada 2017, UFSC, p. 44–45](https://repositorio.ufsc.br/xmlui/handle/123456789/186136) · [JBRJ, p. 123](https://monografiasfloradobrasil.jbrj.gov.br/begoniaceae.pdf#page=123) |
| *Nidularium innocentii* | [JBRJ, p. 1497](https://monografiasfloradobrasil.jbrj.gov.br/bromeliaceae.pdf#page=1497) · [Bourscheid 2008, UFSC, PDF p. 45](https://repositorio.ufsc.br/bitstream/handle/123456789/90861/260099.pdf?sequence=1&isAllowed=y#page=45) |
| *Vriesea carinata* | [JBRJ, p. 2113](https://monografiasfloradobrasil.jbrj.gov.br/bromeliaceae.pdf#page=2113) · [*V. incurvata*, p. 2218](https://monografiasfloradobrasil.jbrj.gov.br/bromeliaceae.pdf#page=2218) · [Flora de São Bento do Sul](https://sites.google.com/site/florasbs/bromeliaceae/vriesea-9) |
| *Nephrolepis cordifolia* | [Base atual: "Exótica"](https://servicos.jbrj.gov.br/v2/flora/taxon/Nephrolepis%20cordifolia) · [JBRJ 2020: "Nativa", p. 7](https://monografiasfloradobrasil.jbrj.gov.br/nephrolepidaceae.pdf#page=7) · [Hovenkamp & Miyamoto 2005](https://zenodo.org/records/6267413) |
| *Costus arabicus* | [JBRJ, p. 28; gênero na p. 23](https://monografiasfloradobrasil.jbrj.gov.br/costaceae.pdf#page=28) · [*C. spiralis*, p. 45](https://monografiasfloradobrasil.jbrj.gov.br/costaceae.pdf#page=45) |
| *Sisyrinchium palmifolium* | [JBRJ, p. 445–448](https://monografiasfloradobrasil.jbrj.gov.br/iridaceae.pdf#page=445) |
| *Petunia scheideana* | [Flora de São Bento do Sul](https://sites.google.com/site/florasbs/solanaceae/petunia), que transcreve a Flora do Brasil 2020 |

## Como contribuir com a revisão

Abra uma [revisão botânica](https://github.com/jnferretti/atlantic-forest-3d/issues/new?template=revisao-botanica.md) por espécie. Priorize o guapuruvu, o ingá, o tanheiro, a embaúba, a begônia e a cana-do-brejo. Registre também os caracteres que o modelo não permite avaliar. Uma contribuição individual não certifica toda a coleção.
