import { Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { modeloMata } from './src/vegetacao/modelosMata.js';
import { catalogoQualidade } from './src/vegetacao/catalogoQualidade.js';
import { colecaoGaruva } from './src/vegetacao/colecaoGaruva.js';
import { canteiroNativo } from './src/vegetacao/canteirosNativos.js';
import { criar as begonia } from './src/vegetacao/garuvaBegonia.js';
import { criar as nidularium } from './src/vegetacao/garuvaNidularium.js';
import { criar as vriesea } from './src/vegetacao/garuvaVriesea.js';
import { criar as samambaia } from './src/vegetacao/garuvaSamambaia.js';

const catalogo = new Map(catalogoQualidade.map(ficha => [ficha.chave, ficha]));
const construtores = { 201: begonia, 202: nidularium, 203: vriesea, 204: samambaia };

function geometriaGuia(id) {
  const construir = construtores[id];
  if (!construir) return canteiroNativo(colecaoGaruva[id].tipo, true);

  const grupo = construir();
  grupo.updateMatrixWorld(true);
  const partes = [];
  const ramos = [];
  let deslocamento = 0;
  grupo.traverse(malha => {
    if (!malha.isMesh) return;
    const g = malha.geometry.applyMatrix4(malha.matrixWorld);
    const n = g.attributes.position.count;
    for (const inicio of g.userData.ramos ?? []) ramos.push(deslocamento + inicio);
    deslocamento += n;
    // Algumas partes do visor não têm UV. O sentinela distingue os órgãos sem foto.
    if (!g.hasAttribute('uv')) g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(n * 2), 2));
    if (!g.hasAttribute('uvFoto')) {
      g.setAttribute('uvFoto', new Float32BufferAttribute(new Float32Array(n * 2).fill(-1), 2));
    }
    partes.push(g);
    malha.material.map?.dispose();
    malha.material.dispose();
  });
  const g = mergeGeometries(partes, true);
  for (const parte of partes) parte.dispose();
  if (!g) throw new Error('Falha ao unir as partes de guia-' + id);
  g.name = grupo.name;
  g.userData.ramos = ramos;
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

export function criarGeometria(chave, opcoes = {}, interior) {
  const ficha = catalogo.get(chave);
  if (!ficha) throw new RangeError('Espécie desconhecida');
  if (!opcoes || typeof opcoes !== 'object' || Array.isArray(opcoes)) {
    throw new TypeError('As opções devem ser um objeto');
  }
  for (const nome of Object.keys(opcoes)) {
    if (nome !== 'variante' && nome !== 'lod') throw new TypeError('Opção desconhecida: ' + nome);
  }
  const { variante = 0, lod = 0 } = opcoes;
  const unica = ficha.perfilMata === null;
  for (const [nome, valor, limite] of [['variante', variante, unica ? 0 : 4], ['lod', lod, unica ? 0 : 2]]) {
    if (!Number.isInteger(valor) || valor < 0 || valor > limite) {
      throw new RangeError(`${chave}: ${nome} deve ser um inteiro de 0 a ${limite}`);
    }
  }
  if (unica) return geometriaGuia(ficha.idGuia);
  return modeloMata(ficha.perfilMata, lod, variante, true, true, { individual: true, interior });
}
