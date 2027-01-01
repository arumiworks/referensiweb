import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { AmbientLight, BoxGeometry, DirectionalLight, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import type { ModelName } from '../../shared/models.ts'
import { MODELS } from '../../shared/models.ts'
import { Player } from '../play/engines/figures.tsx'
import { Stage } from '../play/models/stage.tsx'

/** For agents: one scene, or the cast, with nothing around it. Take a screenshot to use it as a cover or a reference. */
export default function Studio() {
  const { name = '' } = useParams()
  if (name === 'panel') return <Panel />
  if (name === 'cast')
    return (
      <div className="grid h-dvh grid-cols-4 items-center bg-[#fff3d6] p-[6vw]">
        {[0, 1, 2, 3].map((t) => (
          <Player key={t} team={t} className="max-h-[80vh] w-full" />
        ))}
      </div>
    )
  return Object.hasOwn(MODELS, name) ? (
    <div className="relative h-dvh">
      <Stage source={{ name: name as ModelName }} still={false} marks="names" bare />
    </div>
  ) : (
    <p className="p-6">{Object.keys(MODELS).join(', ')}, cast, panel</p>
  )
}

/** Measures a real panel. No link leads here. Large text, so a photo of the screen is enough. */
function Panel() {
  const [box, setBox] = useState({ w: 0, h: 0, sw: 0, sh: 0, dpr: 1 })
  const [touches, setTouches] = useState(0),
    [peak, setPeak] = useState(0),
    [cancels, setCancels] = useState(0)
  const [gpu, setGpu] = useState('…'),
    [fps, setFps] = useState<number | null>(null)
  const live = useRef(new Set<number>())
  useEffect(() => {
    const read = () => setBox({ w: innerWidth, h: innerHeight, sw: screen.width, sh: screen.height, dpr: devicePixelRatio })
    read()
    addEventListener('resize', read)
    const down = (e: PointerEvent) => {
      live.current.add(e.pointerId)
      setTouches(live.current.size)
      setPeak((n) => Math.max(n, live.current.size))
    }
    const up = (e: PointerEvent) => {
      live.current.delete(e.pointerId)
      setTouches(live.current.size)
    }
    const cancel = (e: PointerEvent) => {
      live.current.delete(e.pointerId)
      setTouches(live.current.size)
      setCancels((n) => n + 1)
    }
    addEventListener('pointerdown', down)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', cancel)
    return () => {
      removeEventListener('resize', read)
      removeEventListener('pointerdown', down)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', cancel)
    }
  }, [])
  useEffect(() => {
    const canvas = document.createElement('canvas')
    let gl: WebGLRenderer
    try {
      gl = new WebGLRenderer({ canvas, antialias: true })
    } catch {
      setGpu('tidak ada')
      setFps(0)
      return
    }
    const info = gl.getContext().getParameter(gl.getContext().RENDERER) as string
    setGpu(info)
    gl.setSize(160, 90)
    gl.setPixelRatio(devicePixelRatio)
    const scene = new Scene(),
      cam = new PerspectiveCamera(40, 160 / 90, 0.1, 20)
    cam.position.z = 3
    scene.add(new AmbientLight(0xffffff, 0.7), new DirectionalLight(0xffffff, 1))
    const mesh = new Mesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: '#1f63d6' }))
    scene.add(mesh)
    const host = document.getElementById('panel-3d')
    host?.append(canvas)
    let frames = 0,
      start = performance.now(),
      raf = 0
    const tick = (now: number) => {
      mesh.rotation.y += 0.04
      mesh.rotation.x += 0.02
      gl.render(scene, cam)
      frames++
      if (now - start >= 5000) {
        setFps(Math.round(frames / ((now - start) / 1000)))
        gl.dispose()
        canvas.remove()
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      gl.dispose()
      canvas.remove()
    }
  }, [])
  const line = (k: string, v: string) => (
    <p className="text-[2rem] leading-tight">
      <b>{k}</b> {v}
    </p>
  )
  return (
    <div className="min-h-dvh bg-background p-8 font-sans text-foreground">
      <h1 className="font-display text-[3rem] font-extrabold">Ukur panel</h1>
      {line('Jendela', `${box.w} × ${box.h}`)}
      {line('Layar', `${box.sw} × ${box.sh}`)}
      {line('Kerapatan piksel', String(box.dpr))}
      {line('Sentuhan sekarang', String(touches))}
      {line('Sentuhan terbanyak', String(peak))}
      {line('Sentuhan batal', String(cancels))}
      {line('Gambar 3D', gpu)}
      {line('Gambar per detik', fps === null ? 'mengukur 5 detik' : String(fps))}
      {line('Peramban', navigator.userAgent)}
      <div className="mt-6">
        <div className="h-3 bg-foreground" style={{ width: 380 }} />
        <p className="mt-2 text-[2rem]">Ukur garis ini dengan penggaris</p>
      </div>
      <div id="panel-3d" className="mt-4 h-[90px] w-[160px]" aria-hidden="true" />
    </div>
  )
}
