import { criarVento } from '../vento.mjs'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const ambientes = {
  dia:     { ceu: 0xf5fbff, ambiente: 1.65, sol: 0xfff4dc, intensidade: 2.35, direcao: [-3, 6, 3], sombra: .19 },
  tarde:   { ceu: 0xffebdc, ambiente: 1.45, sol: 0xffbc79, intensidade: 3.1, direcao: [5, 3, 2], sombra: .22 },
  estudio: { ceu: 0xffffff, ambiente: 2.05, sol: 0xffffff, intensidade: 1.65, direcao: [-2, 4, 5], sombra: .11 },
}

export function criarCena(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setClearColor(0xe8eddf)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false

  const cena = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, .002, 30)
  camera.position.set(0, 0, 2)
  const controles = new OrbitControls(camera, canvas)
  controles.minDistance = .025
  controles.maxDistance = 12

  // A transformação fica no suporte para preservar a escala original dos GLBs.
  const suporte = new THREE.Group()
  const ceu = new THREE.HemisphereLight(0xffffff, 0xc8c4a0)
  const sol = new THREE.DirectionalLight()
  const recorte = new THREE.DirectionalLight(0xfff9df, 1.05)
  recorte.position.set(2, 3, -4)
  sol.castShadow = true
  const resolucao = matchMedia('(pointer: coarse)').matches ? 1024 : 2048
  sol.shadow.mapSize.set(resolucao, resolucao)
  Object.assign(sol.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: .1, far: 12 })
  sol.shadow.camera.updateProjectionMatrix()
  sol.shadow.normalBias = .001
  sol.shadow.bias = -.00012
  sol.shadow.radius = 3
  cena.add(suporte, ceu, sol, recorte)

  const plano = new THREE.PlaneGeometry(1, 1)
  const chao = new THREE.Mesh(plano, new THREE.ShadowMaterial({ color: 0x314027, depthWrite: false }))
  chao.rotation.x = -Math.PI / 2
  chao.scale.setScalar(6)
  chao.receiveShadow = true
  const contato = new THREE.Mesh(plano, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `
      varying vec2 ponto;
      void main() {
        ponto = uv - 0.5;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 ponto;
      void main() {
        float r2 = dot(ponto, ponto);
        gl_FragColor = vec4(.035, .055, .018, .3 * exp(-260. * r2) + .16 * exp(-24. * r2));
        #include <colorspace_fragment>
      }`,
  }))
  contato.rotation.x = chao.rotation.x
  cena.add(chao, contato)

  const tamanho = new THREE.Vector3()
  const folha = new THREE.Vector3()
  const flor = new THREE.Vector3()
  let temFlor = false
  const amostras = []
  let modoVista = 'inteira'
  let quadro = 0
  let encerrada = false

  const reduzir = matchMedia('(prefers-reduced-motion: reduce)')
  let vento
  let ultimaSombra = -Infinity
  function movimento() {
    renderer.shadowMap.needsUpdate = true
    desenhar()
  }
  reduzir.addEventListener('change', movimento)

  function desenhar() {
    if (quadro || encerrada) return
    quadro = requestAnimationFrame(agora => {
      quadro = 0
      if (vento) {
        vento.atualizar(agora / 1000, reduzir.matches ? 0 : 1)
        // Reutiliza o mapa entre atualizações da sombra.
        if (agora - ultimaSombra >= 100) {
          renderer.shadowMap.needsUpdate = true
          ultimaSombra = agora
        }
        if (!reduzir.matches) desenhar()
      }
      renderer.render(cena, camera)
    })
  }

  function luz(modo) {
    const config = ambientes[modo] ?? ambientes.dia
    ceu.color.setHex(config.ceu)
    ceu.intensity = config.ambiente
    sol.color.setHex(config.sol)
    sol.intensity = config.intensidade
    sol.position.fromArray(config.direcao)
    chao.material.opacity = config.sombra
    renderer.shadowMap.needsUpdate = true
    desenhar()
  }

  function enquadrar() {
    if (!suporte.children.length) return
    const detalhe = modoVista === 'folha'
    const inclinacao = tamanho.y < .65 ? (detalhe ? 1.18 : .73) : .14
    const seno = Math.sin(inclinacao)
    const cosseno = Math.cos(inclinacao)
    const campo = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    let distancia = .13 / (campo * Math.min(1, camera.aspect))
    if (!detalhe) {
      // Projeta o contorno para evitar a folga dos cantos vazios da caixa.
      const espaco = Math.min(.85, 1 - 148 / Math.max(360, canvas.clientHeight))
      distancia = 0
      for (const { x, y, z } of amostras) {
        const raio = Math.max(Math.abs(x) / camera.aspect, Math.abs(y * cosseno - z * seno))
        distancia = Math.max(distancia, raio / (espaco * campo) + y * seno + z * cosseno)
      }
    }
    controles.target.set(0, 0, 0)
    if (detalhe && tamanho.y >= .65) controles.target.copy(folha)
    if (detalhe && temFlor) controles.target.copy(flor)
    camera.position.set(0, seno, cosseno).multiplyScalar(distancia).add(controles.target)
    controles.update()
    desenhar()
  }

  function vista(modo) {
    modoVista = modo
    controles.maxPolarAngle = modo === 'livre' ? Math.PI : Math.PI / 2 - .02
    if (modo !== 'livre') enquadrar()
  }

  function mostrar(objeto, chave) {
    vento?.dispose()
    vento = null
    suporte.clear()
    amostras.length = 0
    chao.visible = contato.visible = false
    desenhar()
    if (!objeto) return
    suporte.position.setScalar(0)
    suporte.scale.setScalar(1)
    suporte.add(objeto)
    suporte.updateMatrixWorld(true)
    const caixa = new THREE.Box3().setFromObject(objeto, true)
    // O plano das raízes está na origem do modelo, acima da saia enterrada.
    const arvore = chave?.startsWith('mata-')
    if (arvore) caixa.min.y = 0
    caixa.getSize(tamanho)
    const maior = Math.max(tamanho.x, tamanho.y, tamanho.z)
    if (!maior) return
    if (arvore) vento = criarVento(objeto)
    tamanho.divideScalar(maior)
    suporte.scale.setScalar(1 / maior)
    caixa.getCenter(suporte.position).multiplyScalar(-1 / maior)
    suporte.updateMatrixWorld(true)
    chao.position.y = -tamanho.y / 2 - .0002
    renderer.clippingPlanes = arvore
      ? [new THREE.Plane(new THREE.Vector3(0, 1, 0), -chao.position.y)]
      : []
    contato.position.set(suporte.position.x, chao.position.y, suporte.position.z)
    contato.scale.setScalar(tamanho.y < .65 ? .95 : .48)
    chao.visible = contato.visible = true

    // Procura um ponto real na folhagem frontal, inclusive em copas vazadas.
    folha.set(0, tamanho.y * .22, tamanho.z * .25)
    const ponto = new THREE.Vector3()
    let melhor = Infinity
    let destaque = -Infinity
    temFlor = false
    const buscarFlor = ['guia-203','guia-206','guia-207'].includes(chave)
    objeto.traverse(no => {
      if (!no.isMesh) return
      no.castShadow = no.receiveShadow = true
      const folhas = /folha|leaf/i.test(no.material.name)
      const pos = no.geometry.attributes.position
      const indice = no.geometry.index
      const total = indice?.count ?? pos.count
      const passo = Math.max(1, Math.floor(total / 5000))
      for (let i = 0; i < total; i += passo) {
        ponto.fromBufferAttribute(pos, indice ? indice.getX(i) : i).applyMatrix4(no.matrixWorld)
        amostras.push(ponto.clone())
        // Enquadrar uma flor frontal, em vez de mirar no centro vazio do canteiro.
        const cor = no.geometry.attributes.color
        if (buscarFlor && !folhas && cor) {
          const j = indice ? indice.getX(i) : i
          if (cor.getX(j) > .35 && cor.getX(j) > cor.getY(j) * 1.1) {
            const nota = ponto.y + ponto.z * .6 - Math.abs(ponto.x) * .5
            if (nota > destaque) {
              destaque = nota
              flor.copy(ponto)
              temFlor = true
            }
          }
        }
        if (!folhas) continue
        const peso = ponto.x ** 2 + (ponto.y - tamanho.y * .24) ** 2 - ponto.z * .35
        if (peso < melhor) {
          melhor = peso
          folha.copy(ponto)
        }
      }
    })
    renderer.shadowMap.needsUpdate = true
    enquadrar()
  }

  function redimensionar() {
    const { clientWidth: largura, clientHeight: altura } = canvas
    if (!largura || !altura) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(largura, altura, false)
    camera.aspect = largura / altura
    camera.updateProjectionMatrix()
    if (modoVista !== 'livre') enquadrar()
    desenhar()
  }

  const observador = new ResizeObserver(redimensionar)
  observador.observe(canvas)
  controles.addEventListener('change', desenhar)
  redimensionar()
  luz('dia')
  mostrar(null)

  function dispose() {
    encerrada = true
    cancelAnimationFrame(quadro)
    reduzir.removeEventListener('change', movimento)
    observador.disconnect()
    controles.removeEventListener('change', desenhar)
    controles.dispose()
    vento?.dispose()
    vento = null
    suporte.clear()
    amostras.length = 0
    plano.dispose()
    contato.material.dispose()
    chao.material.dispose()
    sol.shadow.dispose()
    renderer.dispose()
  }

  return { mostrar, luz, vista, dispose }
}
