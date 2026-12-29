import {
  DoubleSide, Float32BufferAttribute, Mesh, MeshStandardMaterial, NoColorSpace, SRGBColorSpace,
} from 'three';

export function criarSubbosque(chave, g, folha, ficha) {
  const { position, uv, uvFoto, color, cor, aV } = g.attributes;
  const cores = new Float32BufferAttribute(new Float32Array(position.count * 3), 3);
  const nervuras = chave === 'guia-201';
  if (folha) folha.colorSpace = nervuras ? NoColorSpace : SRGBColorSpace;

  for (let i = 0; i < position.count; i++) {
    const lamina = uvFoto.getX(i) >= 0;
    if (lamina) uv.setXY(i, uvFoto.getX(i), uvFoto.getY(i));
    for (let j = 0; j < 3; j++) {
      // O visor fornece RGB linear. Os canteiros compactam a raiz da cor e a oclusão.
      const tom = color ? color.getComponent(i, j) : (cor.getComponent(i, j) * 255 / 180) ** 2 * aV.getW(i);
      // A foto da begônia é monocromática e depende da pigmentação da lâmina.
      const valor = lamina && folha ? (nervuras ? 2 * tom : .5 + tom) : tom;
      cores.setComponent(i, j, Math.min(1, valor));
    }
  }
  g.setAttribute('color', cores);

  // Cada triângulo pertence a um único órgão. Só as lâminas têm UV fotográfico.
  const lotes = [[], []];
  const indices = g.index.array;
  for (let i = 0; i < indices.length; i += 3) {
    const lote = uvFoto.getX(indices[i]) >= 0 ? 1 : 0;
    lotes[lote].push(indices[i], indices[i + 1], indices[i + 2]);
  }
  for (const nome of ['uvFoto', 'cor', 'aV', 'aGalho']) g.deleteAttribute(nome);
  g.clearGroups();
  const materiais = [];
  let inicio = 0;
  for (const [k, lote] of lotes.entries()) {
    if (!lote.length) continue;
    indices.set(lote, inicio);
    g.addGroup(inicio, lote.length, materiais.length);
    inicio += lote.length;
    materiais.push(new MeshStandardMaterial({
      name: k ? 'Folhas' : 'Estrutura', vertexColors: true, side: DoubleSide,
      roughness: k ? .67 : .9, map: k ? folha ?? null : null,
    }));
  }
  const planta = new Mesh(g, materiais);
  planta.name = ficha.taxon;
  planta.userData = { chave, nome: ficha.nome, fonte: ficha.url, creditos: 'CREDITOS.md' };
  return planta;
}
