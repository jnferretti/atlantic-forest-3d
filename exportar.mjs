import { writeFile } from 'node:fs/promises'
import { crc32, deflateSync } from 'node:zlib'
import { RGBAFormat, TextureSource } from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'

function bloco(tipo, dados) {
  const resultado = Buffer.alloc(12 + dados.length)
  resultado.writeUInt32BE(dados.length)
  resultado.write(tipo, 4)
  dados.copy(resultado, 8)
  resultado.writeUInt32BE(crc32(resultado.subarray(4, -4)), resultado.length - 4)
  return resultado
}

function png({data, width, height}, flipY) {
  if (data?.BYTES_PER_ELEMENT !== 1 || data.length !== width * height * 4) {
    throw new TypeError('Esperada DataTexture RGBA de 8 bits por canal')
  }
  const cabecalho = Buffer.alloc(13)
  cabecalho.writeUInt32BE(width)
  cabecalho.writeUInt32BE(height, 4)
  cabecalho[8] = 8
  cabecalho[9] = 6
  const largura = width * 4
  // Cada linha começa com o byte zero do filtro PNG.
  const linhas = Buffer.alloc((largura + 1) * height)
  for (let y = 0; y < height; y++) {
    const inicio = (flipY ? height - 1 - y : y) * largura
    linhas.set(data.subarray(inicio, inicio + largura), y * (largura + 1) + 1)
  }
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'), bloco('IHDR', cabecalho),
    bloco('IDAT', deflateSync(linhas)), bloco('IEND', Buffer.alloc(0))
  ])
}

// Adaptador local à instância do GLTFExporter. Evita canvas e DOM.
function imagensNode(writer) {
  const cache = [new WeakMap(), new WeakMap()]
  writer.buildNormalMapTextureAsync = async (mapa, x, y) => {
    const data = mapa.image.data.slice()
    for(let i=0;i<data.length;i+=4){
      if(x)data[i]=255-data[i]
      if(y)data[i+1]=255-data[i+1]
    }
    const t=mapa.clone()
    t.source=new TextureSource({...mapa.image,data})
    return t
  }
  writer.processImage = (imagem, formato, flipY) => {
    if (formato !== RGBAFormat) throw new TypeError('Formato esperado RGBA')
    const mapa = cache[flipY ? 1 : 0]
    if (mapa.has(imagem)) return mapa.get(imagem)
    const bytes = png(imagem, flipY)
    const buffer = new ArrayBuffer(Math.ceil(bytes.length / 4) * 4)
    new Uint8Array(buffer).set(bytes)
    const views = writer.json.bufferViews ??= []
    const images = writer.json.images ??= []
    const bufferView = views.push({
      buffer: writer.processBuffer(buffer), byteOffset: writer.byteOffset, byteLength: bytes.length
    }) - 1
    writer.byteOffset += buffer.byteLength
    const id = images.push({bufferView, mimeType: 'image/png'}) - 1
    mapa.set(imagem, id)
    return id
  }
  return {name: 'imagensNode'}
}

// O exportador binário lê dois Blobs via FileReader. Compartilhar o adaptador
// entre exportações simultâneas e removê-lo ao terminar a última.
class Leitor {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend()
  }
}
let emCurso = 0

export async function exportarGLB(objeto, destino) {
  const exportador = new GLTFExporter().register(imagensNode)
  globalThis.FileReader ??= Leitor
  emCurso++
  try {
    const dados = await exportador.parseAsync(objeto, {binary: true})
    await writeFile(destino, new Uint8Array(dados))
  } finally {
    if (--emCurso === 0 && globalThis.FileReader === Leitor) delete globalThis.FileReader
  }
}
