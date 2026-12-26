import { useEffect, useRef, useState } from 'react'
import { ACESFilmicToneMapping, AmbientLight, Box3, Color, DirectionalLight, Group, Mesh, PCFShadowMap, PMREMGenerator, PerspectiveCamera, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from 'three'
import type { Material, Object3D } from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { MODELS } from '../../../shared/models.ts'
import type { ModelName } from '../../../shared/models.ts'
import type { Media, Part } from '../../../shared/media.ts'
import { cn } from '../../lib/cn.ts'
import { BUILD } from './index.ts'
import type { Built } from './kit.ts'
import { spot } from './kit.ts'

/** A scene made in code, or a GLB file another agent delivered. */
export type Source = { name: ModelName } | { media: Media }
export const sourceInfo = (s: Source): { title: string; alt: string; backdrop: string; parts: readonly Part[]; note?: string } =>
  'name' in s ? { ...MODELS[s.name], title: MODELS[s.name].name } : { title: s.media.alt, alt: s.media.alt, backdrop: '#e8eef7', parts: s.media.parts ?? [] }

async function load(s: Source): Promise<Built> {
  if ('name' in s) return BUILD[s.name]()
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
  const file = (await new GLTFLoader().loadAsync(s.media.url)).scene, group = new Group()
  // Any size and any origin: centre it and scale it to about 4 units.
  const b = new Box3().setFromObject(file), size = b.getSize(new Vector3()), k = 4 / Math.max(size.x, size.y, size.z, 0.001), mid = b.getCenter(new Vector3())
  file.scale.setScalar(k); file.position.copy(mid).multiplyScalar(-k)
  file.traverse((o) => { if (o instanceof Mesh) { o.castShadow = true; o.receiveShadow = true } })
  group.add(file)
  const at: Built['at'] = {}
  for (const p of s.media.parts ?? []) if (p.at) at[p.id] = spot(file, ...p.at)
  return { group, at, camera: [2.4, 1.6, 6.4] }
}
const clean = (o: Object3D) => o.traverse((x) => { const m = x as Mesh; m.geometry?.dispose(); for (const q of [m.material].flat() as (Material & { map?: { dispose(): void } | null })[]) { q?.map?.dispose(); q?.dispose() } })

/** Turns, zooms and shows markers on the parts. Without WebGL the list of parts still works. */
export function Stage({ source, still, marks, picked, wrong, onPick, bare }: { source: Source; still: boolean; marks: 'names' | 'numbers'; picked?: string | null; wrong?: string | null; onPick?: (part: string) => void; bare?: boolean }) {
  const host = useRef<HTMLDivElement>(null), dots = useRef<Record<string, HTMLButtonElement | null>>({})
  const [state, setState] = useState<'wait' | 'ready' | 'none'>('wait')
  const live = useRef({ still, onPick }); live.current = { still, onPick }
  const info = sourceInfo(source), key = 'name' in source ? source.name : source.media.id
  useEffect(() => {
    const el = host.current!
    let gone = false, stop = () => {}
    setState('wait')
    void (async () => {
      let gl: WebGLRenderer
      try { gl = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: Boolean(bare) }) } catch { setState('none'); return }
      let built: Built
      try { built = await load(source) } catch { gl.dispose(); if (!gone) setState('none'); return }
      if (gone) { gl.dispose(); clean(built.group); return }
      const scene = new Scene(); scene.background = new Color(info.backdrop)
      gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.toneMapping = ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap
      const pm = new PMREMGenerator(gl), room = new RoomEnvironment(), env = pm.fromScene(room, 0.04); scene.environment = env.texture; scene.environmentIntensity = 0.55
      const sun = new DirectionalLight('#fff4e2', 2.6); sun.position.set(-4, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03
      Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 30 })
      const rim = new DirectionalLight('#bcd4ff', 0.9); rim.position.set(6, 3, -6)
      scene.add(sun, rim, new AmbientLight('#ffffff', 0.35), built.group)
      const cam = new PerspectiveCamera(36, 1, 0.1, 120), target = new Vector3(...(built.target ?? [0, 0, 0])), dir = new Vector3(...built.camera).sub(target)
      const c = new OrbitControls(cam, gl.domElement); c.target.copy(target); c.enableDamping = true; c.enablePan = false; c.autoRotateSpeed = 0.7; c.minPolarAngle = 0.25; c.maxPolarAngle = 1.75
      let touched = false; c.addEventListener('start', () => { touched = true })
      const fit = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; gl.setSize(w, h); cam.aspect = w / h; const far = dir.length() * Math.max(1, 1.42 / cam.aspect); c.minDistance = far * 0.45; c.maxDistance = far * 1.5; if (!touched) cam.position.copy(target).addScaledVector(dir.clone().normalize(), far); cam.updateProjectionMatrix() }
      gl.domElement.style.touchAction = 'none'; el.prepend(gl.domElement); fit()
      const ro = new ResizeObserver(fit); ro.observe(el)
      // A tap on the object itself works too. A drag does not count as a tap.
      const ray = new Raycaster(); let down: [number, number] | null = null
      gl.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY] })
      gl.domElement.addEventListener('pointerup', (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return; const r = gl.domElement.getBoundingClientRect(); ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), cam); for (const hit of ray.intersectObject(built.group, true)) { const part = hit.object.userData.part as string | undefined; if (part) { live.current.onPick?.(part); return } if (hit.object instanceof Mesh) return } })
      const v = new Vector3(), t0 = performance.now(); let clock = 0, last = t0
      gl.setAnimationLoop((now) => {
        const dt = Math.min(0.1, (now - last) / 1000); last = now
        if (!live.current.still) { clock += dt; built.update?.(clock) }
        c.autoRotate = !touched && !live.current.still && !bare; c.update(); gl.render(scene, cam)
        const w = el.clientWidth, h = el.clientHeight
        for (const [id, o] of Object.entries(built.at)) { const d = dots.current[id]; if (!d) continue; o.getWorldPosition(v).project(cam); d.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)` }
      })
      setState('ready')
      stop = () => { gl.setAnimationLoop(null); ro.disconnect(); c.dispose(); env.dispose(); pm.dispose(); room.dispose(); clean(built.group); gl.dispose(); gl.domElement.remove() }
    })()
    return () => { gone = true; stop() }
  }, [key, bare])
  return (
    <div ref={host} className="absolute inset-0 overflow-hidden" role="group" aria-label={info.alt} style={{ background: info.backdrop }} data-state={state}>
      {state === 'none' && <p className="absolute inset-0 grid place-items-center bg-surface p-[2em] text-center text-secondary">Perangkat ini tidak bisa menampilkan gambar 3D. Pakai daftar bagian untuk belajar.</p>}
      {state === 'ready' && !bare && info.parts.map((p, i) => (
        <button key={p.id} ref={(e) => { dots.current[p.id] = e }} type="button" onClick={() => onPick?.(p.id)} aria-label={marks === 'names' ? p.name : `Titik ${i + 1}`} aria-pressed={picked === p.id}
          className={cn('absolute top-0 left-0 grid min-h-[max(2.3em,36px)] min-w-[max(2.3em,36px)] place-items-center rounded-full border-2 border-white px-[0.7em] text-[0.95em] font-semibold whitespace-nowrap shadow-[0_2px_10px_rgb(0_0_0/.35)] transition-colors duration-150', wrong === p.id ? 'bg-error text-white' : picked === p.id ? (marks === 'names' ? 'z-10 bg-action text-white' : 'z-10 bg-correct text-white') : 'bg-white/95 text-ink')}>{marks === 'names' ? p.name : i + 1}</button>
      ))}
    </div>
  )
}
