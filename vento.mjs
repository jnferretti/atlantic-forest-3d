import { ShaderChunk, MeshDepthMaterial, MeshDistanceMaterial, RGBADepthPacking } from 'three'

// Modelos em metros, com o pé em y=0. A fase acompanha a posição no mundo,
// inclusive em InstancedMesh. O vento segue o eixo X mesmo em árvores giradas.
// Espalhamento aproximado no verso das folhas, depois da atenuação
// pela sombra. Reaproveita a direção, cor e albedo já lidos pelo Three.
const iluminacao = ShaderChunk.lights_fragment_begin.replace(
  /(getDirectionalLightInfo[\s\S]*?RE_Direct\([^;]*;)/,
  `$1
  reflectedLight.directDiffuse += material.diffuseColor * directLight.color
    * vec3(0.125, 0.155, 0.075)
    * max(0.0, -dot(geometryNormal, directLight.direction))
    * (0.35 + 0.65 * max(0.0, -dot(geometryViewDir, directLight.direction)));
  `
)
const movimento = `
  mat4 arvore = modelMatrix;
  #ifdef USE_INSTANCING
    arvore *= instanceMatrix;
  #endif
  float fase = dot(arvore[3].xz, vec2(0.29, 0.13));
  float t = tempoVento;
  float rajada = 0.65 + 0.35 * sin(0.83*t - fase);
  float yVento = max(position.y, 0.0);
  float flexao = yVento * yVento / (4.0 + yVento);
  vec2 direcao = normalize(vec2(arvore[0].x, arvore[2].x));
  float ramo = dot(position, vec3(0.81, 0.47, 0.63));
  float balanco = 0.009 + 0.012*sin(1.67*t - fase) + 0.004*sin(2.91*t + ramo - fase);
  transformed.xz += direcao * (forcaVento * rajada * flexao * balanco);
  #ifdef FOLHAS_VENTO
    float ponta = clamp(uv.x, 0.0, 1.0) * min(yVento, 1.0);
    float onda = sin(8.3*t + 4.1*ramo - fase);
    transformed.y += forcaVento * rajada * ponta * 0.018 * onda;
  #endif
`

/**
 * Aplique uma vez ao GLB, à planta ou ao grupo de árvores antes de renderizar.
 * Use materiais exclusivos do grupo. Chame atualizar(segundos) a cada quadro
 * com o tempo acumulado e dispose() antes de liberar os modelos.
 */
export function criarVento(objeto, { intensidade = 1 } = {}) {
  const tempoVento = { value: 0 }
  const forcaVento = { value: intensidade }
  const materiais = new Set()
  const restaurar = []

  function aplicar(material, folhas) {
    if (materiais.has(material)) return
    materiais.add(material)
    const compilar = material.onBeforeCompile
    const chave = material.customProgramCacheKey
    const base = chave.call(material)
    material.customProgramCacheKey = () => base + '|vento|' + folhas + '|' + (material.name === 'Folhas')
    material.onBeforeCompile = function(shader, renderer) {
      compilar.call(this, shader, renderer)
      Object.assign(shader.uniforms, { tempoVento, forcaVento })
      if (folhas && material.isMeshStandardMaterial && material.name === 'Folhas') {
        shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_begin>', iluminacao)
      }
      shader.vertexShader = `
        uniform float tempoVento;
        uniform float forcaVento;
        ${folhas ? '#define FOLHAS_VENTO' : ''}
      ` + shader.vertexShader.replace('#include <project_vertex>', movimento + '\n#include <project_vertex>')
    }
    material.needsUpdate = true
    restaurar.push(() => {
      material.onBeforeCompile = compilar
      material.customProgramCacheKey = chave
      material.needsUpdate = true
    })
  }

  objeto.traverse(no => {
    if (!no.isMesh) return
    const lista = Array.isArray(no.material) ? no.material : [no.material]
    const folha = m => /folha|leaf/i.test(m.name)
    for (const material of lista) aplicar(material, folha(material))
    for (const campo of ['customDepthMaterial', 'customDistanceMaterial']) {
      const anterior = no[campo]
      if (!anterior) {
        const sombra = campo === 'customDepthMaterial'
          ? new MeshDepthMaterial({ depthPacking: RGBADepthPacking })
          : new MeshDistanceMaterial()
        no[campo] = sombra
        restaurar.push(() => {
          no[campo] = anterior
          sombra.dispose()
        })
      }
      aplicar(no[campo], lista.every(folha))
    }
  })

  return {
    atualizar(segundos, forca = intensidade) {
      tempoVento.value = segundos
      forcaVento.value = forca
    },
    dispose() {
      while (restaurar.length) restaurar.pop()()
      materiais.clear()
    },
  }
}
