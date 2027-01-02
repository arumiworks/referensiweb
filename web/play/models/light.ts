import type { WebGLRenderer } from 'three'
import { AmbientLight, Color, DirectionalLight, Matrix4, Mesh, NeutralToneMapping, PCFShadowMap, PMREMGenerator, Scene, Vector3 } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { Built } from './kit.ts'

/** The one light every 3D scene shares. See visuals/MASTER.md, section 1. */
export function light(gl: WebGLRenderer, built: Built, backdrop: string) {
  gl.toneMapping = NeutralToneMapping
  gl.toneMappingExposure = 0.95
  gl.shadowMap.enabled = true
  gl.shadowMap.type = PCFShadowMap
  const scene = new Scene(),
    pm = new PMREMGenerator(gl),
    room = new RoomEnvironment(),
    env = pm.fromScene(room, 0.04)
  scene.background = new Color(backdrop)
  scene.environment = env.texture
  scene.environmentIntensity = 0.5
  const sun = new DirectionalLight('#fff4e2', 2.6)
  sun.position.set(-4, 9, 7)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.radius = 5
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 30 })
  const rim = new DirectionalLight('#bcd4ff', 0.9)
  rim.position.set(6, 3, -6)
  scene.add(sun, rim, new AmbientLight('#ffffff', 0.2), built.group)
  return {
    scene,
    dispose: () => {
      env.dispose()
      pm.dispose()
      room.dispose()
      sun.dispose()
      rim.dispose()
    },
  }
}

/** Finds the camera distance and centre that show the whole scene in a frame of any shape. */
export function framer(built: Built, fov: number) {
  const target = new Vector3(...(built.target ?? [0, 0, 0])),
    back = new Vector3(...built.camera).sub(target).normalize()
  const right = new Vector3(0, 1, 0).cross(back).normalize(),
    up = back.clone().cross(right),
    view = new Matrix4().makeBasis(right, up, back).transpose(),
    pts: Vector3[] = []
  built.group.updateMatrixWorld(true)
  built.group.traverse((o) => {
    if (!(o instanceof Mesh) || o.userData.unframed) return
    const p = o.geometry.getAttribute('position'),
      step = Math.max(1, Math.floor(p.count / 60))
    for (let i = 0; i < p.count; i += step) pts.push(new Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).sub(target).applyMatrix4(view))
  })
  const fit = (k: 'x' | 'y', slope: number) => {
    let a = -Infinity,
      b = -Infinity
    for (const p of pts) {
      a = Math.max(a, p.z + p[k] / slope)
      b = Math.max(b, p.z - p[k] / slope)
    }
    return (a + b) / 2
  }
  // Centres what is seen from distance `far`.
  const shift = (k: 'x' | 'y', far: number) => {
    let lo = -20,
      hi = 20
    for (let n = 0; n < 24; n++) {
      const s = (lo + hi) / 2
      let a = -Infinity,
        b = -Infinity
      for (const p of pts) {
        const q = (p[k] - s) / (far - p.z)
        a = Math.max(a, q)
        b = Math.max(b, -q)
      }
      if (a > b) lo = s
      else hi = s
    }
    return lo
  }
  return (aspect: number) => {
    const t = Math.tan((fov * Math.PI) / 360),
      far = Math.max(fit('x', t * aspect * 0.88), fit('y', t * 0.86))
    const centre = target.clone().addScaledVector(right, shift('x', far)).addScaledVector(up, shift('y', far))
    return { far, target: centre, position: centre.clone().addScaledVector(back, far) }
  }
}
