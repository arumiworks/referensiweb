import type { BufferGeometry as Geo, Material, MeshStandardMaterialParameters } from 'three'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Points,
  PointsMaterial,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/** What a scene gives to the stage. `at` says where each part's marker sits. */
export interface Built {
  group: Group
  at: Record<string, Object3D>
  update?: (t: number) => void
  camera: [number, number, number]
  target?: [number, number, number]
}
export type V3 = [number, number, number]

/** Matte, clay-like surface. One look for every scene. */
export const mat = (color: string, o: MeshStandardMaterialParameters = {}) => new MeshStandardMaterial({ color, roughness: 0.78, metalness: 0, ...o })
export const glow = (color: string, k = 1.4) => new MeshStandardMaterial({ color, emissive: new Color(color), emissiveIntensity: k, roughness: 0.6 })
export function put(parent: Object3D, geo: Geo, m: Material | string, at: V3 = [0, 0, 0], part?: string) {
  const o = new Mesh(geo, typeof m === 'string' ? mat(m) : m)
  o.position.set(...at)
  o.castShadow = true
  o.receiveShadow = true
  if (part) o.userData.part = part
  parent.add(o)
  return o
}
/** An invisible point that a marker follows. */
export const spot = (parent: Object3D, ...at: V3) => {
  const o = new Object3D()
  o.position.set(...at)
  parent.add(o)
  return o
}
export const ball = (r: number, d = 40) => new SphereGeometry(r, d, Math.round(d * 0.7))
export const box = (x: number, y: number, z: number, r = 0.06) => new RoundedBoxGeometry(x, y, z, 4, Math.min(r, x / 2, y / 2, z / 2))
export const cyl = (a: number, b: number, h: number, n = 48) => new CylinderGeometry(a, b, h, n)
export const cone = (r: number, h: number, n = 48) => new ConeGeometry(r, h, n)
export const pill = (r: number, l: number) => new CapsuleGeometry(r, l, 10, 24)
export const tube = (pts: V3[], r: number, n = 48) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), n, r, 12)
/** A stick from one point to another. */
export function stick(parent: Object3D, a: V3, b: V3, r: number, m: Material | string, part?: string) {
  const A = new Vector3(...a),
    B = new Vector3(...b),
    o = put(parent, cyl(r, r, A.distanceTo(B), 20), m, [0, 0, 0], part)
  o.position.copy(A).add(B).multiplyScalar(0.5)
  o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), B.sub(A).normalize())
  return o
}
export function arrow(parent: Object3D, a: V3, b: V3, color: string, part?: string, r = 0.05) {
  const g = new Group(),
    A = new Vector3(...a),
    B = new Vector3(...b),
    d = B.clone().sub(A).normalize(),
    neck = B.clone().addScaledVector(d, -r * 5)
  stick(g, a, neck.toArray() as V3, r, glow(color, 0.35), part)
  const h = put(g, cone(r * 2.6, r * 5.5, 24), glow(color, 0.35), neck.addScaledVector(d, r * 2.6).toArray() as V3, part)
  h.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d)
  parent.add(g)
  return g
}
/** Thin dark edges, for solids where the edges are the lesson. */
export const edges = (o: Mesh, angle = 25) => {
  o.add(new LineSegments(new EdgesGeometry(o.geometry, angle), new LineBasicMaterial({ color: '#161616', transparent: true, opacity: 0.55 })))
  return o
}
/** A flat leaf or petal, pointing up, bent a little. */
export function leafShape(w: number, h: number) {
  const s = new Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(w, h * 0.25, w * 0.8, h * 0.8, 0, h)
  s.bezierCurveTo(-w * 0.8, h * 0.8, -w, h * 0.25, 0, 0)
  return s
}
export function cloud(parent: Object3D, at: V3, k: number, color = '#ffffff', part?: string) {
  const g = new Group()
  g.position.set(...at)
  g.scale.setScalar(k)
  for (const [x, y, z, r] of [
    [0, 0, 0, 0.62],
    [0.65, -0.08, 0.05, 0.46],
    [-0.65, -0.06, 0, 0.5],
    [0.28, 0.32, -0.08, 0.46],
    [-0.3, 0.28, 0.1, 0.42],
    [1.05, -0.2, 0, 0.28],
    [-1.08, -0.2, 0, 0.3],
  ] as const)
    put(g, ball(r, 28), mat(color, { roughness: 1 }), [x, y, z], part)
  parent.add(g)
  return g
}
/** Draws a texture. Returns null where there is no canvas, such as in tests. */
export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  if (typeof document === 'undefined') return null
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  let c: CanvasRenderingContext2D | null = null
  try {
    c = el.getContext('2d')
  } catch {
    /* no canvas */
  }
  if (!c) return null
  draw(c)
  const t = new CanvasTexture(el)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}
/** Steady pseudo-random numbers, so a scene looks the same each time. */
export const rnd = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
export function stars(parent: Object3D, n = 700, far = 42) {
  const r = rnd(7),
    a = new Float32Array(n * 3),
    v = new Vector3()
  for (let i = 0; i < n; i++) {
    v.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1)
      .normalize()
      .multiplyScalar(far * (0.7 + r() * 0.3))
    a.set(v.toArray(), i * 3)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(a, 3))
  parent.add(
    new Points(g, new PointsMaterial({ color: '#dbe6ff', size: 0.13, transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false })),
  )
}
export const twoSided = (color: string, o: MeshStandardMaterialParameters = {}) => mat(color, { side: DoubleSide, ...o })

// Rough outlines in degrees, longitude then latitude. Enough to recognise the land from across the room.
const LAND: number[][] = [
  [
    -165, 65, -155, 71, -125, 70, -95, 72, -80, 73, -62, 60, -55, 52, -66, 44, -75, 38, -81, 30, -81, 25, -90, 30, -97, 26, -95, 18, -88, 16, -83, 9, -78, 8,
    -85, 11, -94, 16, -105, 20, -112, 28, -118, 34, -124, 42, -125, 49, -135, 58, -150, 60, -160, 56,
  ],
  [-78, 8, -70, 12, -60, 9, -50, 1, -35, -6, -39, -16, -48, -26, -58, -36, -66, -45, -69, -54, -75, -50, -72, -35, -70, -18, -81, -5],
  [
    -17, 15, -16, 22, -9, 31, -5, 36, 10, 37, 20, 32, 32, 31, 36, 23, 43, 12, 51, 11, 41, -2, 40, -15, 33, -26, 27, -34, 18, -34, 12, -17, 9, -1, 9, 4, -4, 5,
    -12, 8,
  ],
  [
    -9, 38, -9, 43, -1, 44, -4, 48, 5, 53, 9, 57, 6, 62, 15, 69, 28, 71, 45, 67, 68, 69, 80, 73, 105, 77, 140, 73, 170, 69, 180, 66, 170, 60, 163, 58, 158, 52,
    155, 58, 142, 59, 138, 53, 131, 43, 127, 38, 126, 34, 122, 40, 121, 31, 114, 22, 108, 21, 109, 12, 104, 9, 101, 13, 103, 2, 99, 8, 95, 16, 90, 22, 80, 15,
    78, 8, 73, 18, 67, 25, 57, 26, 51, 28, 56, 24, 58, 20, 45, 13, 43, 15, 35, 28, 36, 36, 27, 37, 23, 38, 19, 41, 13, 45, 18, 40, 12, 42, 4, 43, 0, 39, -5, 36,
  ],
  [114, -22, 122, -17, 131, -12, 136, -12, 139, -17, 142, -11, 146, -19, 153, -27, 150, -37, 141, -38, 131, -32, 115, -34],
  [109, 1, 115, 5, 119, 5, 117, 0, 115, -4, 110, -3],
  [95, 5, 99, 3, 104, -2, 106, -6, 101, -3],
  [105, -6, 114, -7, 114, -9, 106, -8],
  [119, 1, 125, 2, 121, 0, 123, -5, 119, -5],
  [131, -1, 141, -3, 150, -10, 142, -9, 138, -8, 132, -4],
  [44, -25, 50, -15, 47, -25],
  [130, 32, 140, 36, 142, 43, 139, 38],
  [-5, 50, 1, 52, -3, 58, -6, 56],
  [167, -46, 174, -41, 178, -38, 173, -35, 173, -41],
  [120, 14, 122, 18, 126, 7, 123, 10],
]
const ICE: number[][] = [
  [-55, 82, -25, 82, -20, 72, -40, 65, -45, 60, -53, 68, -60, 76],
  [-180, -72, -60, -66, 0, -70, 90, -67, 180, -72, 180, -90, -180, -90],
]
export const worldMap = () =>
  paint(1024, 512, (c) => {
    c.fillStyle = '#2f7fd1'
    c.fillRect(0, 0, 1024, 512)
    const fill = (ps: number[][], color: string) => {
      c.fillStyle = color
      for (const p of ps) {
        c.beginPath()
        for (let i = 0; i < p.length; i += 2) c.lineTo(((p[i]! + 180) / 360) * 1024, ((90 - p[i + 1]!) / 180) * 512)
        c.closePath()
        c.fill()
      }
    }
    fill(LAND, '#6cc070')
    fill(ICE, '#f4f8fb')
  })
