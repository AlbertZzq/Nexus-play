import {
  AmbientLight, BoxGeometry, Color, DirectionalLight, Fog, CylinderGeometry, RingGeometry, Group, MathUtils,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, Raycaster, Scene,
  Spherical, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { P2Game } from '../../data/p2Catalog'
import type { CameraView } from './cameraCommand'

export function createShowroom(
  host: HTMLDivElement,
  onSelect: (id: string) => void,
  onAvailabilityChange: (available: boolean) => void,
  onViewChange: (view: CameraView | null) => void,
  options: {
    desktop?: boolean
    preview?: boolean
    initialView?: CameraView | null
    onOpenDetails?: (id: string) => void
    onHover?: (label: string | null) => void
  } = {},
) {
  const { desktop = false, preview = false } = options
  const canvas = document.createElement('canvas')
  if (!window.WebGL2RenderingContext || !window.ResizeObserver) return null
  const context = canvas.getContext('webgl2', { antialias: true })
  if (!context) return null

  const renderer = new WebGLRenderer({ canvas, context })
  const compact = window.matchMedia('(pointer: coarse)').matches
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.75))
  canvas.setAttribute('aria-hidden', 'true')
  host.append(canvas)

  const scene = new Scene()
  scene.background = new Color(0x0a1020)
  scene.fog = new Fog(0x0a1020, 11, 28)
  const camera = new PerspectiveCamera(36, 1, 0.1, 100)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.rotateSpeed = 0.58
  controls.zoomSpeed = 0.76
  controls.minAzimuthAngle = desktop ? -Infinity : -1.15
  controls.maxAzimuthAngle = desktop ? Infinity : 1.15
  controls.minPolarAngle = desktop ? MathUtils.degToRad(66) : 0.42
  controls.maxPolarAngle = desktop ? MathUtils.degToRad(80) : Math.PI / 2 - 0.025
  controls.enableZoom = !(desktop && preview)
  controls.target.set(0, desktop ? 1.50 : 1.16, 0)

  let disposed = false
  function render() {
    if (disposed || context!.isContextLost()) return
    if (desktop) orientExhibits()
    renderer.render(scene, camera)
  }
  let homeDistance = 0
  let lastView: CameraView | null = null
  let viewTimer: number | undefined
  function getView(): CameraView | null {
    if (!homeDistance || disposed || context!.isContextLost()) return null
    return {
      yaw: Math.round(MathUtils.radToDeg(controls.getAzimuthalAngle())),
      pitch: Math.round(90 - MathUtils.radToDeg(controls.getPolarAngle())),
      zoom: Math.round(100 * homeDistance / controls.getDistance()),
    }
  }
  function publishView() {
    viewTimer = undefined
    const view = getView()
    if (!view) return
    if (lastView?.yaw === view.yaw && lastView.pitch === view.pitch && lastView.zoom === view.zoom) return
    lastView = view
    onViewChange(view)
  }
  function onViewChanged() {
    setHover()
    render()
    if (viewTimer === undefined) viewTimer = window.setTimeout(publishView, 50)
  }
  controls.addEventListener('change', onViewChanged)

  const keyLight = new DirectionalLight(0xc4ddff, 2.2)
  keyLight.position.set(-3, 8, 6)
  scene.add(new AmbientLight(0xd7e7ff, 1.25), keyLight)

  const deck = new Mesh(
    new CylinderGeometry(desktop ? 4.70 : 3.45, desktop ? 4.77 : 3.52, 0.16, 72),
    new MeshStandardMaterial({ color: 0x15233a, roughness: 0.58, metalness: 0.38 }),
  )
  deck.position.set(0, -0.13, -0.35)
  scene.add(deck)
  const halo = new Mesh(
    new RingGeometry(desktop ? 4.45 : 3.22, desktop ? 4.48 : 3.24, 96),
    new MeshBasicMaterial({ color: 0x4975a6, transparent: true, opacity: 0.52 }),
  )
  halo.rotation.x = -Math.PI / 2
  halo.position.set(0, -0.045, -0.35)
  scene.add(halo)

  // Fixed markers make the direction and speed of an orbit visible on the turntable.
  const markerGeometry = desktop ? new BoxGeometry(0.025, 0.012, 0.18) : null
  const markerMaterial = desktop ? new MeshBasicMaterial({ color: 0x526a8d }) : null
  if (markerGeometry && markerMaterial) {
    for (let i = 0; i < 36; i++) {
      const angle = i * Math.PI / 18
      const tick = new Mesh(markerGeometry, markerMaterial)
      tick.position.set(Math.sin(angle) * 4.30, -0.04, Math.cos(angle) * 4.30 - 0.35)
      tick.rotation.y = angle
      tick.scale.z = i % 3 === 0 ? 1.7 : 0.65
      scene.add(tick)
    }
  }
  const caseGeometry = new BoxGeometry(1.68, 0.88, 0.07)
  const plinthGeometry = new CylinderGeometry(0.79, 0.92, 0.16, 48)
  const rimGeometry = new RingGeometry(0.745, 0.785, 64)
  const caseSides = new MeshStandardMaterial({ color: 0x334665, roughness: 0.55 })
  const outlineMaterial = desktop ? new MeshBasicMaterial({ color: 0x9ee8ff }) : null
  const loader = new TextureLoader()
  function makeExhibit(game: P2Game) {
    const exhibit = new Group()
    const front = new MeshBasicMaterial({ color: 0x627b9e })
    let active = true
    const texture = loader.load(game.cover.src, image => {
      if (!active) return
      const aspect = image.image.width / image.image.height
      const coverAspect = 1.68 / 0.88
      image.repeat.set(Math.min(1, coverAspect / aspect), Math.min(1, aspect / coverAspect))
      image.offset.set((1 - image.repeat.x) / 2, (1 - image.repeat.y) / 2)
      front.color.set(0xffffff)
      front.map = image
      front.needsUpdate = true
      render()
    })
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())

    const box = new Mesh(caseGeometry, [caseSides, caseSides, caseSides, caseSides, front, caseSides])
    box.position.y = 0.88
    const standMaterial = new MeshStandardMaterial({ color: 0x233753, roughness: 0.52, metalness: 0.35 })
    const stand = new Mesh(plinthGeometry, standMaterial)
    stand.position.y = 0.08
    const rim = new Mesh(rimGeometry, new MeshBasicMaterial({ color: 0x476689, transparent: true, opacity: 0.72 }))
    rim.rotation.x = -Math.PI / 2
    rim.position.y = 0.17
    exhibit.add(stand, rim, box)
    const outline = outlineMaterial ? new Mesh(caseGeometry, outlineMaterial) : null
    const pedestal = desktop ? new Mesh(plinthGeometry, standMaterial) : null
    if (outline && pedestal) {
      outline.scale.set(1.035, 1.065, 0.6)
      outline.visible = false
      box.add(outline)
      pedestal.scale.set(0.79, 1, 0.79)
      exhibit.add(pedestal)
    }
    scene.add(exhibit)

    return {
      id: game.id, title: game.title, exhibit, box, rim, stand, standMaterial, outline, pedestal,
      dispose() {
        active = false
        scene.remove(exhibit)
        texture.dispose()
        front.dispose()
        rim.material.dispose()
        standMaterial.dispose()
      },
    }
  }
  let exhibits: ReturnType<typeof makeExhibit>[] = []
  // Central exhibit and five fixed positions around the rear arc.
  const slots = desktop ? [
    [0, 0.09, 0, 1.60, 0],
    [-3.05, 0.42, 1.20, 0.90, 0],
    [-2.34, 0.42, -2.36, 0.90, 0],
    [0, 0.42, -3.46, 0.90, 0],
    [2.34, 0.42, -2.36, 0.90, 0],
    [3.05, 0.42, 1.20, 0.90, 0],
  ] : [
    [0, 0.12, 0.84, 1.36, 0],
    [-2.33, 0.07, 0.15, 0.84, 0.24],
    [-1.78, 0.32, -1.17, 0.78, 0.19],
    [0, 1.08, -1.88, 0.76, 0],
    [1.78, 0.32, -1.17, 0.78, -0.19],
    [2.33, 0.07, 0.15, 0.84, -0.24],
  ]
  function orientExhibits() {
    const yaw = controls.getAzimuthalAngle()
    const sin = Math.sin(yaw), cos = Math.cos(yaw)
    for (const { exhibit, box, pedestal, rim, stand } of exhibits) {
      if (!pedestal) continue
      const { x, y, z } = exhibit.position
      // Keep bases fixed to the deck. Raise the rear mounts to keep their art visible behind the center.
      const depth = x * sin + z * cos
      const lift = Math.max(0, -depth) * 0.32 / exhibit.scale.y
      box.position.y = 0.88 + lift
      stand.position.y = 0.08 + lift
      rim.position.y = 0.17 + lift
      box.rotation.order = 'YXZ'
      box.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z) + 0.07 * Math.sin(yaw + x)
      box.rotation.x = -0.35 * (Math.PI / 2 - controls.getPolarAngle())
      const height = (y + 0.055) / exhibit.scale.y + lift
      pedestal.position.y = lift - height / 2
      pedestal.scale.y = height / 0.16
    }
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let animation = 0
  let selection = -1

  const ray = new Raycaster()
  const pointer = new Vector2()
  const pointers = new Set<number>()
  let tap: { id: number; x: number; y: number } | undefined

  let hovered: typeof exhibits[number] | undefined
  let dragStarted = false
  function dragged(dx: number, dy: number) {
    const distance = Math.hypot(dx, dy)
    return desktop ? distance >= 6 : distance > 7
  }
  function hitAt(event: PointerEvent) {
    if (context!.isContextLost()) return undefined
    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height || event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) return undefined
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2)
    ray.setFromCamera(pointer, camera)
    const targets = desktop
      ? [deck, ...exhibits.flatMap(item => item.pedestal ? [item.box, item.stand, item.pedestal] : [item.box, item.stand])]
      : exhibits.map(item => item.box)
    const hit = ray.intersectObjects(targets, false)[0]
    return exhibits.find(item => item.box === hit?.object)
  }
  function atCenter(item: typeof exhibits[number]) {
    // Selection changes immediately, but details belong to the case once it reaches the center.
    return item === exhibits[selection] && Math.hypot(item.exhibit.position.x, item.exhibit.position.z) < 0.08
  }
  function setHover(item?: typeof hovered) {
    if (!desktop || hovered === item) return
    if (hovered?.outline) hovered.outline.visible = false
    hovered = item
    if (item?.outline) item.outline.visible = true
    canvas.style.cursor = item ? 'pointer' : ''
    options.onHover?.(item ? item.title + (atCenter(item) ? ' · View details' : ' · Select game') : null)
    render()
  }
  function onDown(event: PointerEvent) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    pointers.add(event.pointerId)
    dragStarted = false
    tap = pointers.size === 1 ? { id: event.pointerId, x: event.clientX, y: event.clientY } : undefined
  }
  function onMove(event: PointerEvent) {
    if (tap?.id === event.pointerId && dragged(event.clientX - tap.x, event.clientY - tap.y)) {
      tap = undefined
      dragStarted = true
      setHover()
      if (desktop) canvas.style.cursor = 'grabbing'
    }
    if (desktop && !pointers.size && event.pointerType !== 'touch') setHover(hitAt(event))
  }
  function cancelPointer(event: PointerEvent) {
    pointers.delete(event.pointerId)
    if (tap?.id === event.pointerId) tap = undefined
    if (dragStarted && !pointers.size) {
      dragStarted = false
      canvas.style.cursor = ''
    }
  }
  function onUp(event: PointerEvent) {
    const start = tap
    cancelPointer(event)
    if (start?.id !== event.pointerId || dragged(event.clientX - start.x, event.clientY - start.y)) return
    const item = hitAt(event)
    if (!item) return
    if (desktop && atCenter(item) && options.onOpenDetails) options.onOpenDetails(item.id)
    else onSelect(item.id)
  }
  function onLeave() { setHover() }
  function onContextLost(event: Event) {
    event.preventDefault()
    setHover()
    lastView = null
    onViewChange(null)
    onAvailabilityChange(false)
  }
  function onContextRestored() {
    onAvailabilityChange(true)
    onViewChanged()
  }
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('pointercancel', cancelPointer)
  canvas.addEventListener('lostpointercapture', cancelPointer)
  canvas.addEventListener('webglcontextlost', onContextLost)
  canvas.addEventListener('webglcontextrestored', onContextRestored)

  function fitCamera(view?: CameraView | null) {
    const halfFov = Math.tan(MathUtils.degToRad(camera.fov / 2))
    const distance = desktop ? Math.max(8.55, 5.35 / (halfFov * camera.aspect)) : Math.max(6, 3.13 / (halfFov * camera.aspect))
    controls.minDistance = distance * (desktop ? 0.70 : 0.59)
    controls.maxDistance = distance * (desktop ? 1.55 : 1.85)
    homeDistance = Math.hypot(distance, distance * 0.31)
    if (view) {
      const orbit = new Spherical(homeDistance * 100 / view.zoom, MathUtils.degToRad(90 - view.pitch), MathUtils.degToRad(view.yaw))
      camera.position.setFromSpherical(orbit).add(controls.target)
    } else {
      camera.position.set(0, controls.target.y + distance * 0.31, distance)
    }
    controls.update()
    onViewChanged()
  }
  function reset() { fitCamera() }
  function resize() {
    const { clientWidth: width, clientHeight: height } = host
    if (!width || !height) return
    const view = desktop ? getView() ?? options.initialView : null
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    fitCamera(view)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()

  return {
    getView,
    setGames(games: readonly P2Game[]) {
      setHover()
      cancelAnimationFrame(animation)
      for (const item of exhibits) item.dispose()
      exhibits = games.map(makeExhibit)
      selection = -1
    },
    select(id: string) {
      const index = exhibits.findIndex(item => item.id === id)
      if (index < 0 || index === selection) return
      setHover()
      const instant = selection < 0 || reducedMotion.matches
      selection = index
      cancelAnimationFrame(animation)
      const moves = exhibits.map((item, i) => {
        const [x, y, z, scale, yaw] = slots[(i - index + exhibits.length) % exhibits.length]
        const active = i === index
        item.rim.material.color.setHex(active ? 0x9edfff : 0x476689)
        item.standMaterial.emissive.setHex(active ? 0x1b3a64 : 0)
        return {
          group: item.exhibit, from: item.exhibit.position.clone(), to: new Vector3(x, y, z),
          scaleFrom: item.exhibit.scale.x, scaleTo: scale,
          yawFrom: item.exhibit.rotation.y, yawTo: yaw,
        }
      })
      const start = performance.now()
      function frame(now: number) {
        const progress = instant ? 1 : Math.min(1, (now - start) / 380)
        const eased = 1 - Math.pow(1 - progress, 3)
        for (const move of moves) {
          move.group.position.lerpVectors(move.from, move.to, eased)
          move.group.scale.setScalar(MathUtils.lerp(move.scaleFrom, move.scaleTo, eased))
          move.group.rotation.y = MathUtils.lerp(move.yawFrom, move.yawTo, eased)
        }
        if (progress < 1) setHover()
        render()
        if (progress < 1) animation = requestAnimationFrame(frame)
      }
      frame(start)
    },
    rotate(x: number, y: number) {
      const orbit = new Spherical().setFromVector3(camera.position.clone().sub(controls.target))
      orbit.theta = MathUtils.clamp(orbit.theta - x * Math.PI, controls.minAzimuthAngle, controls.maxAzimuthAngle)
      orbit.phi = MathUtils.clamp(orbit.phi - y * Math.PI, controls.minPolarAngle, controls.maxPolarAngle)
      camera.position.setFromSpherical(orbit).add(controls.target)
      controls.update()
    },
    zoom(factor: number) {
      camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target)
      controls.update()
      render()
    },
    reset,
    dispose() {
      disposed = true
      cancelAnimationFrame(animation)
      observer.disconnect()
      window.clearTimeout(viewTimer)
      controls.removeEventListener('change', onViewChanged)
      controls.dispose()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointercancel', cancelPointer)
      canvas.removeEventListener('lostpointercapture', cancelPointer)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      for (const item of exhibits) item.dispose()
      markerGeometry?.dispose()
      markerMaterial?.dispose()
      outlineMaterial?.dispose()
      caseGeometry.dispose()
      caseSides.dispose()
      plinthGeometry.dispose()
      rimGeometry.dispose()
      deck.geometry.dispose()
      deck.material.dispose()
      halo.geometry.dispose()
      halo.material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
