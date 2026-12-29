import { BufferAttribute, Vector3 } from 'three'

function selecionar(atributo, vertices) {
  if (atributo.isInstancedBufferAttribute) return atributo
  const { array, itemSize, normalized, data, offset = 0 } = atributo
  const valores = new array.constructor(vertices.length * itemSize)
  for (let i = 0; i < vertices.length; i++) {
    const inicio = vertices[i] * (data?.stride ?? itemSize) + offset
    for (let j = 0; j < itemSize; j++) valores[i * itemSize + j] = array[inicio + j]
  }
  const Tipo = atributo.isInterleavedBufferAttribute ? BufferAttribute : atributo.constructor
  const novo = new Tipo(valores, itemSize, normalized)
  novo.name = atributo.name
  novo.setUsage(data?.usage ?? atributo.usage)
  if (atributo.gpuType !== undefined) novo.gpuType = atributo.gpuType
  return novo
}

export function limparGeometria(g) {
  const p = g.getAttribute('position')
  if (!p) throw new TypeError('Geometria sem position')
  const total = g.index?.count ?? p.count
  const indice = i => g.index ? g.index.getX(i) : i
  const vertices = [], indices = []
  const remapa = new Int32Array(p.count).fill(-1)
  const prefixo = new Uint32Array(Math.floor(total / 3) + 1)
  const a = new Vector3(), b = new Vector3(), c = new Vector3()
  for (let i = 0; i + 2 < total; i += 3) {
    const x = indice(i), y = indice(i + 1), z = indice(i + 2)
    a.fromBufferAttribute(p, x)
    b.fromBufferAttribute(p, y).sub(a)
    c.fromBufferAttribute(p, z).sub(a)
    const area2 = b.cross(c).lengthSq()
    if (Number.isFinite(area2) && area2 > 0) {
      for (const v of [x, y, z]) {
        if (remapa[v] === -1) remapa[v] = vertices.push(v) - 1
        indices.push(remapa[v])
      }
    }
    prefixo[i / 3 + 1] = indices.length
  }

  const saida = g.clone()
  for (const [nome, atributo] of Object.entries(g.attributes)) {
    saida.setAttribute(nome, selecionar(atributo, vertices))
  }
  for (const [nome, lista] of Object.entries(g.morphAttributes)) {
    saida.morphAttributes[nome] = lista.map(attr => selecionar(attr, vertices))
  }
  if (g.index) saida.setIndex(indices)
  const antes = i => prefixo[Math.floor(Math.min(i, total) / 3)]
  saida.clearGroups()
  for (const {start, count, materialIndex} of g.groups) {
    const n = antes(start + count) - antes(start)
    if (n) saida.addGroup(antes(start), n, materialIndex)
  }
  const {start, count} = g.drawRange
  saida.setDrawRange(antes(start), count === Infinity ? Infinity : antes(start + count) - antes(start))

  // Conservar normais de autoria e reconstruir só as ausentes ou inválidas.
  const original = saida.getAttribute('normal')
  saida.deleteAttribute('normal')
  saida.computeVertexNormals()
  const normal = saida.getAttribute('normal')
  const valida = v => Number.isFinite(v.lengthSq()) && v.lengthSq() > 0
  for (let i = 0; i < normal.count; i++) {
    if (original) a.fromBufferAttribute(original, i)
    if (!original || !valida(a)) a.fromBufferAttribute(normal, i)
    if (!valida(a)) a.set(0, 1, 0)
    a.normalize()
    normal.setXYZ(i, a.x, a.y, a.z)
  }
  saida.computeBoundingBox()
  saida.computeBoundingSphere()
  return saida
}
