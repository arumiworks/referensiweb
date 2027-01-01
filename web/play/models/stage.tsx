import { useEffect, useRef, useState } from 'react'
import type { Material, Object3D } from 'three'
import { Box3, Group, Mesh, PerspectiveCamera, Raycaster, Vector2, Vector3, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { Media, Part } from '../../../shared/media.ts'
import { stillOf } from '../../../shared/media.ts'
import type { ModelName } from '../../../shared/models.ts'
import { MODELS } from '../../../shared/models.ts'
import { cn } from '../../lib/cn.ts'
import { Press } from '../press.tsx'
import { BUILD } from './index.ts'
import type { Built } from './kit.ts'
import { spot } from './kit.ts'
import { framer, light } from './light.ts'

/** A scene made in code, or a GLB file another agent delivered. */
export type Source = { name: ModelName } | { media: Media }
export const sourceInfo = (s: Source): { title: string; alt: string; backdrop: string; parts: readonly Part[]; note?: string } =>
  'name' in s ? { ...MODELS[s.name], title: MODELS[s.name].name } : { title: s.media.alt, alt: s.media.alt, backdrop: '#e8eef7', parts: s.media.parts ?? [] }

async function load(s: Source): Promise<Built> {
  if ('name' in s) return BUILD[s.name]()
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
  const file = (await new GLTFLoader().loadAsync(s.media.url)).scene,
    group = new Group()
  // Any size and any origin: centre it and scale it to about 4 units.
  const b = new Box3().setFromObject(file),
    size = b.getSize(new Vector3()),
    k = 4 / Math.max(size.x, size.y, size.z, 0.001),
    mid = b.getCenter(new Vector3())
  file.scale.setScalar(k)
  file.position.copy(mid).multiplyScalar(-k)
  file.traverse((o) => {
    if (o instanceof Mesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  group.add(file)
  const at: Built['at'] = {}
  for (const p of s.media.parts ?? []) {
    if (p.at) at[p.id] = spot(file, ...p.at)
    // The names were checked when the file was installed, so a tap on the object itself finds its part too.
    file.traverse((o) => {
      if (o.name === p.id || o.name.startsWith(`${p.id}_`) || o.name.startsWith(`${p.id}.`))
        o.traverse((x) => {
          x.userData.part ??= p.id
        })
    })
  }
  return { group, at, camera: [2.4, 1.6, 6.4] }
}
/** What stands in the place of a scene while it loads, and for good where it cannot run. */
const stillFor = (s: Source) => ('name' in s ? stillOf(s.name) : s.media.poster)
const clean = (o: Object3D) =>
  o.traverse((x) => {
    const m = x as Mesh
    m.geometry?.dispose()
    for (const q of [m.material].flat() as (Material & { map?: { dispose(): void } | null })[]) {
      q?.map?.dispose()
      q?.dispose()
    }
  })

/** Turns, zooms and shows markers on the parts. Without WebGL the list of parts still works. */
export function Stage({
  source,
  still,
  marks,
  picked,
  wrong,
  onPick,
  onState,
  bare,
}: {
  source: Source
  still: boolean
  marks: 'names' | 'numbers'
  picked?: string | null
  wrong?: string | null
  onPick?: (part: string) => void
  onState?: (s: 'wait' | 'ready' | 'none') => void
  bare?: boolean
}) {
  const host = useRef<HTMLDivElement>(null),
    dots = useRef<Record<string, HTMLButtonElement | null>>({})
  const [state, setState] = useState<'wait' | 'ready' | 'none'>('wait')
  const live = useRef({ still, onPick })
  live.current = { still, onPick }
  const info = sourceInfo(source),
    key = 'name' in source ? source.name : source.media.id
  useEffect(() => {
    onState?.(state)
  }, [state, onState])
  useEffect(() => {
    const el = host.current!
    let gone = false,
      stop = () => {}
    setState('wait')
    void (async () => {
      let gl: WebGLRenderer
      try {
        gl = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: Boolean(bare) })
      } catch {
        setState('none')
        return
      }
      let built: Built
      try {
        built = await load(source)
      } catch {
        gl.dispose()
        if (!gone) setState('none')
        return
      }
      if (gone) {
        gl.dispose()
        clean(built.group)
        return
      }
      const { scene, dispose } = light(gl, built, info.backdrop)
      gl.setPixelRatio(devicePixelRatio)
      const lost = (e: Event) => {
        e.preventDefault()
        if (!gone) setState('none')
      }
      gl.domElement.addEventListener('webglcontextlost', lost)
      const cam = new PerspectiveCamera(36, 1, 0.1, 160),
        frame = framer(built, 36)
      const c = new OrbitControls(cam, gl.domElement)
      c.enableDamping = true
      c.enablePan = false
      c.minPolarAngle = 0.25
      c.maxPolarAngle = 1.75
      const home = new Vector3(),
        top = new Vector3(0, 1, 0)
      let touched = false
      c.addEventListener('start', () => {
        touched = true
      })
      const fit = () => {
        const w = el.clientWidth,
          h = el.clientHeight
        if (!w || !h) return
        gl.setSize(w, h)
        cam.aspect = w / h
        const f = frame(cam.aspect)
        c.minDistance = f.far * 0.4
        c.maxDistance = f.far * 1.5
        if (!touched) {
          home.copy(f.position).sub(f.target)
          c.target.copy(f.target)
          cam.position.copy(f.position)
        }
        cam.updateProjectionMatrix()
      }
      gl.domElement.style.touchAction = 'none'
      el.prepend(gl.domElement)
      fit()
      const ro = new ResizeObserver(() => {
        fit()
        dirty = true
      })
      ro.observe(el)
      let dirty = true
      c.addEventListener('change', () => {
        dirty = true
      })
      // A tap on the object itself works too. A drag does not count as a tap.
      const ray = new Raycaster()
      let down: [number, number] | null = null
      gl.domElement.addEventListener('pointerdown', (e) => {
        down = [e.clientX, e.clientY]
      })
      gl.domElement.addEventListener('pointerup', (e) => {
        if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return
        const r = gl.domElement.getBoundingClientRect()
        ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), cam)
        for (const hit of ray.intersectObject(built.group, true)) {
          const part = hit.object.userData.part as string | undefined
          if (part) {
            live.current.onPick?.(part)
            return
          }
          if (hit.object instanceof Mesh) return
        }
      })
      const v = new Vector3(),
        t0 = performance.now()
      let clock = 0,
        last = t0
      gl.setAnimationLoop((now) => {
        const dt = Math.min(0.1, (now - last) / 1000)
        last = now
        const moving = !live.current.still
        if (moving) {
          clock += dt
          built.update?.(clock)
          dirty = true
        }
        // Sways instead of spinning, so a cutaway always shows its open side.
        if (!touched && moving && !bare) {
          cam.position
            .copy(home)
            .applyAxisAngle(top, 0.32 * Math.sin(clock * 0.4))
            .add(c.target)
          dirty = true
        }
        if (c.update()) dirty = true
        if (!dirty) return
        dirty = false
        gl.render(scene, cam)
        const w = el.clientWidth,
          h = el.clientHeight
        for (const [id, o] of Object.entries(built.at)) {
          const d = dots.current[id]
          if (!d) continue
          o.getWorldPosition(v).project(cam)
          const half = d.offsetWidth / 2 + 4,
            x = ((v.x + 1) / 2) * w
          d.style.transform = `translate(${Math.min(w - half, Math.max(half, x)) - half + 4}px, ${Math.max(4, ((1 - v.y) / 2) * h - d.offsetHeight - 14)}px)`
        }
      })
      setState('ready')
      stop = () => {
        gl.setAnimationLoop(null)
        ro.disconnect()
        c.dispose()
        dispose()
        clean(built.group)
        gl.domElement.removeEventListener('webglcontextlost', lost)
        gl.dispose()
        gl.domElement.remove()
      }
    })()
    return () => {
      gone = true
      stop()
    }
  }, [key, bare])
  return (
    <div ref={host} className="absolute inset-0 overflow-hidden" role="group" aria-label={info.alt} style={{ background: info.backdrop }} data-state={state}>
      {state !== 'ready' && !bare && stillFor(source) && <img src={stillFor(source)} alt={info.alt} className="absolute inset-0 size-full object-cover" />}
      {state === 'none' && (
        <p className="absolute inset-x-0 bottom-0 bg-surface p-[0.8em] text-center text-muted-foreground">
          Perangkat ini tidak bisa memutar gambar 3D. Belajar dari gambar dan daftar bagian.
        </p>
      )}
      {state === 'ready' &&
        !bare &&
        info.parts.map((p, i) => (
          <Press
            key={p.id}
            ref={(e) => {
              dots.current[p.id] = e
            }}
            onPress={() => onPick?.(p.id)}
            aria-label={marks === 'names' ? p.name : `Titik ${i + 1}`}
            aria-pressed={picked === p.id}
            className={cn(
              "absolute top-0 left-0 grid after:absolute after:top-full after:left-1/2 after:h-[14px] after:w-[2px] after:-translate-x-1/2 after:bg-white after:shadow-[0_0_3px_rgb(0_0_0/.5)] after:content-[''] min-h-[max(2.3em,36px)] min-w-[max(2.3em,36px)] place-items-center rounded-full border-2 border-white px-[0.7em] text-[0.95em] font-semibold whitespace-nowrap shadow-[0_2px_10px_rgb(0_0_0/.35)] transition-colors duration-150",
              wrong === p.id
                ? 'bg-error text-white'
                : picked === p.id
                  ? marks === 'names'
                    ? 'z-10 bg-action text-white'
                    : 'z-10 bg-correct text-white'
                  : 'bg-white/95 text-ink',
            )}
          >
            {marks === 'names' ? p.name : i + 1}
          </Press>
        ))}
    </div>
  )
}
