import { BackSide, ExtrudeGeometry, Group, MeshStandardMaterial, Path, RingGeometry, Shape, TorusGeometry, Vector3 } from 'three'
import type { Built, V3 } from './kit.ts'
import { arrow, ball, box, cone, cyl, edges, glow, mat, paint, pill, put, rnd, spot, stars, stick, tube, twoSided, worldMap } from './kit.ts'

export function solids(): Built {
  const group = new Group()
  group.position.y = -0.55
  put(group, cyl(3.7, 3.7, 0.22, 96), '#fff7ea', [0, -0.13, 0])
  const at: Built['at'] = {},
    turning: Group[] = []
  const place = (id: string, x: number, z: number, h: number, make: (g: Group) => void) => {
    const g = new Group()
    g.position.set(x, 0, z)
    make(g)
    group.add(g)
    turning.push(g)
    at[id] = spot(group, x, h + 0.28, z)
  }
  place('cube', -2.5, -0.9, 1.2, (g) => {
    edges(put(g, box(1.2, 1.2, 1.2, 0.015), '#ff7a59', [0, 0.6, 0], 'cube'), 60)
  })
  place('cylinder', -0.85, -1.6, 1.5, (g) => {
    edges(put(g, cyl(0.55, 0.55, 1.5, 72), '#2bb3a3', [0, 0.75, 0], 'cylinder'), 40)
  })
  place('cone', 0.9, -1.6, 1.55, (g) => {
    edges(put(g, cone(0.65, 1.55, 72), '#ffc233', [0, 0.775, 0], 'cone'), 40)
  })
  place('sphere', 2.5, -0.9, 1.3, (g) => {
    put(g, ball(0.65, 64), '#4aa8ff', [0, 0.65, 0], 'sphere')
  })
  place('box', -1.75, 1.1, 0.75, (g) => {
    edges(put(g, box(1.7, 0.75, 0.95, 0.015), '#8b6cf0', [0, 0.375, 0], 'box'), 60)
  })
  place('pyramid', 0.15, 1.5, 1.25, (g) => {
    const m = put(g, cone(0.92, 1.25, 4), mat('#ff8fb1', { flatShading: true }), [0, 0.625, 0], 'pyramid')
    m.rotation.y = Math.PI / 4
    edges(m)
  })
  place('prism', 1.95, 1.1, 0.98, (g) => {
    const m = put(g, cyl(0.65, 0.65, 1.5, 3).rotateY(Math.PI / 2), mat('#7ac74f', { flatShading: true }), [0, 0.325, 0], 'prism')
    m.rotation.z = Math.PI / 2
    edges(m)
  })
  const update = (t: number) =>
    turning.forEach((g, i) => {
      g.rotation.y = Math.sin(t * 0.45 + i) * 0.45
    })
  update(0)
  return { group, update, at, camera: [0, 5.6, 7.4], target: [0, 0.3, 0] }
}

const round = (w: number, h: number, r: number, S: typeof Shape | typeof Path = Shape) => {
  const s = new S(),
    x = -w / 2,
    y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}
export function cell(): Built {
  const group = new Group(),
    D = 2
  const frame = (w: number, h: number, r: number, t: number, c: string, part: string, d: number, z: number) => {
    const s = round(w, h, r) as Shape
    s.holes.push(round(w - t * 2, h - t * 2, Math.max(0.1, r - t), Path) as Path)
    put(
      group,
      new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 16 }),
      c,
      [0, 0, z],
      part,
    )
  }
  frame(6.4, 4.5, 0.9, 0.2, '#4f9d4a', 'wall', D, -D / 2)
  frame(5.94, 4.04, 0.7, 0.09, '#ffd98a', 'membrane', D - 0.12, -D / 2 + 0.02)
  put(
    group,
    new ExtrudeGeometry(round(6.3, 4.4, 0.85) as Shape, { depth: 0.12, bevelEnabled: false, curveSegments: 16 }),
    '#8fd18a',
    [0, 0, -D / 2 - 0.14],
    'wall',
  )
  const vac = put(
    group,
    ball(1, 56),
    new MeshStandardMaterial({ color: '#7cc7ff', transparent: true, opacity: 0.72, roughness: 0.15 }),
    [0.75, 0.1, -0.15],
    'vacuole',
  )
  vac.scale.set(1.55, 1.18, 0.72)
  put(group, ball(0.72, 48), mat('#9b6bdf', { transparent: true, opacity: 0.96 }), [-1.85, 0.65, 0.05], 'nucleus')
  put(group, ball(0.27, 32), '#5a35a8', [-1.68, 0.78, 0.62], 'nucleus')
  put(group, new TorusGeometry(0.74, 0.035, 12, 64), '#c9a9f5', [-1.85, 0.65, 0.05], 'nucleus')
  const chl = (at: V3, rz: number) => {
    const g = new Group()
    g.position.set(...at)
    g.rotation.set(0.35, 0, rz)
    const b = put(g, ball(0.42, 32), '#3fae4c', [0, 0, 0], 'chloroplast')
    b.scale.set(1, 0.62, 0.5)
    for (const x of [-0.2, 0, 0.2])
      for (const y of [0.02, 0.07]) {
        const d = put(g, cyl(0.075, 0.075, 0.035, 20), '#1f7a35', [x, (x ? -0.03 : 0.02) + y * 0.4, 0.2 + y], 'chloroplast')
        d.rotation.x = Math.PI / 2
      }
    group.add(g)
  }
  chl([-2.25, -1.25, 0.25], 0.3)
  chl([-0.9, -1.45, 0.45], -0.2)
  chl([2.45, 1.35, 0.2], -0.5)
  chl([2.5, -1.2, 0.3], 0.7)
  chl([-0.55, 1.45, 0.15], 0.1)
  const mito = (at: V3, rz: number) => {
    const g = new Group()
    g.position.set(...at)
    g.rotation.z = rz
    const b = put(g, pill(0.2, 0.42), '#ff8a4c', [0, 0, 0], 'mitochondrion')
    b.rotation.z = Math.PI / 2
    put(
      g,
      tube(
        [
          [-0.32, 0, 0.17],
          [-0.22, 0.1, 0.18],
          [-0.11, -0.1, 0.2],
          [0, 0.1, 0.2],
          [0.11, -0.1, 0.2],
          [0.22, 0.1, 0.18],
          [0.32, 0, 0.17],
        ],
        0.028,
      ),
      '#ffe0c7',
      [0, 0, 0],
      'mitochondrion',
    )
    group.add(g)
  }
  mito([-2.4, -0.4, 0.45], 0.5)
  mito([0.75, -1.55, 0.5], -0.15)
  mito([0.9, 1.55, 0.35], 0.2)
  mito([-1.05, -0.65, 0.5], -0.6)
  const r = rnd(21),
    dots = mat('#ff5f8f')
  for (let i = 0; i < 46; i++) {
    const x = -2.7 + r() * 5.4,
      y = -1.8 + r() * 3.6
    if (((x - 0.75) / 1.65) ** 2 + ((y - 0.1) / 1.25) ** 2 < 1 || (x + 1.85) ** 2 + (y - 0.65) ** 2 < 0.72) continue
    put(group, ball(0.055, 12), dots, [x, y, -0.3 + r() * 0.9], 'ribosome')
  }
  put(group, ball(0.075, 14), dots, [-1.55, -1.02, 0.75], 'ribosome')
  put(group, ball(0.075, 14), dots, [-1.4, -1.1, 0.72], 'ribosome')
  put(group, ball(0.075, 14), dots, [-1.5, -1.18, 0.75], 'ribosome')
  return {
    group,
    at: {
      wall: spot(group, -3.1, 1.7, 1.02),
      membrane: spot(group, 2.88, 0.35, 0.92),
      nucleus: spot(group, -1.95, 0.55, 0.82),
      vacuole: spot(group, 0.95, 0.1, 0.62),
      chloroplast: spot(group, 2.45, 1.35, 0.52),
      mitochondrion: spot(group, 0.75, -1.55, 0.78),
      ribosome: spot(group, -1.48, -1.1, 0.9),
    },
    camera: [1.6, 1.6, 7.8],
  }
}

export function solar(): Built {
  const group = new Group()
  group.rotation.x = 0.12
  stars(group)
  put(group, ball(0.95, 56), glow('#ffb52e', 1.5), [0, 0, 0], 'sun').castShadow = false
  const halo = put(
    group,
    ball(1.12, 40),
    new MeshStandardMaterial({
      color: '#ff9d2e',
      emissive: '#ff9d2e',
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.22,
      side: BackSide,
      depthWrite: false,
    }),
  )
  halo.castShadow = false
  const bands = (cs: string[]) =>
    paint(64, 256, (c) => {
      let y = 0
      const r = rnd(cs.length * 31)
      while (y < 256) {
        const h = 8 + r() * 22
        c.fillStyle = cs[Math.floor(r() * cs.length)]!
        c.fillRect(0, y, 64, h + 1)
        y += h
      }
    })
  const at: Built['at'] = { sun: spot(group, 0, 0.6, 0.8) },
    arms: { g: Group; body: Group; v: number; a: number }[] = []
  const planet = (id: string, d: number, r: number, color: string, v: number, a: number, more?: (b: Group) => void, map = null as ReturnType<typeof paint>) => {
    const ring = put(
      group,
      new RingGeometry(d - 0.012, d + 0.012, 160),
      new MeshStandardMaterial({ color: '#8fa3d9', emissive: '#8fa3d9', emissiveIntensity: 0.5, transparent: true, opacity: 0.45, side: 2 }),
    )
    ring.rotation.x = -Math.PI / 2
    ring.castShadow = false
    ring.receiveShadow = false
    const g = new Group(),
      body = new Group()
    body.position.x = d
    put(body, ball(r, 40), map ? new MeshStandardMaterial({ map, roughness: 0.85 }) : mat(color), [0, 0, 0], id)
    more?.(body)
    g.add(body)
    group.add(g)
    arms.push({ g, body, v, a })
    at[id] = spot(body, 0, r + 0.12, 0)
  }
  planet('mercury', 1.55, 0.13, '#b7a89a', 1.6, 0.6)
  planet('venus', 2.1, 0.21, '#f0c987', 1.18, 2.3)
  planet('earth', 2.75, 0.23, '#2f7fd1', 1, 4.1, undefined, worldMap())
  planet('mars', 3.35, 0.17, '#e0603a', 0.8, 5.6)
  planet('jupiter', 4.5, 0.58, '#d9a77a', 0.43, 0.9, undefined, bands(['#e8c49a', '#c98d62', '#f3dfc0', '#b5764f', '#e2b184']))
  planet(
    'saturn',
    5.9,
    0.48,
    '#ead1a0',
    0.32,
    2.9,
    (b) => {
      const o = put(b, new RingGeometry(0.62, 1.05, 72), twoSided('#d8c193', { transparent: true, opacity: 0.9 }), [0, 0, 0], 'saturn')
      o.rotation.x = -Math.PI / 2 + 0.45
    },
    bands(['#f0dcb0', '#dcc08c', '#e8cf9f']),
  )
  planet('uranus', 7, 0.35, '#8fdce0', 0.22, 4.6, (b) => {
    const o = put(b, new RingGeometry(0.46, 0.5, 64), twoSided('#cfeff2'), [0, 0, 0], 'uranus')
    o.rotation.y = 1.3
  })
  planet('neptune', 7.95, 0.34, '#3f6df0', 0.18, 5.9)
  const update = (t: number) => {
    for (const { g, body, v, a } of arms) {
      g.rotation.y = a + t * v * 0.16
      body.rotation.y = t * 0.8
    }
  }
  update(0)
  return { group, update, at, camera: [0, 6.2, 11.4] }
}

export function molecules(): Built {
  const group = new Group(),
    R = { C: 0.4, O: 0.36, H: 0.24, N: 0.38, B: 0.36, F: 0.32, S: 0.46 },
    K = { C: '#3f4453', O: '#ff5a4f', H: '#ffffff', N: '#4a7dff', B: '#ffb59e', F: '#7fe08a', S: '#ffd43b' }
  type A = keyof typeof R
  const at: Built['at'] = {},
    spin: Group[] = []
  const mol = (id: string, x: number, y: number, mid: A, end: A, dirs: V3[], double = false) => {
    const g = new Group()
    g.position.set(x, y, 0)
    put(g, ball(R[mid], 40), mat(K[mid], { roughness: 0.4 }), [0, 0, 0], id)
    for (const d of dirs) {
      const u = new Vector3(...d).normalize().multiplyScalar(0.98)
      const e = u.toArray() as V3
      if (double) for (const s of [-0.09, 0.09]) stick(g, [0, s, 0], [e[0], e[1] + s, e[2]], 0.045, '#c9cede', id)
      else stick(g, [0, 0, 0], e, 0.07, '#c9cede', id)
      put(g, ball(R[end], 36), mat(K[end], { roughness: 0.4 }), e, id)
    }
    group.add(g)
    spin.push(g)
    at[id] = spot(group, x, y - 1.3, 0.3)
  }
  const deg = Math.PI / 180,
    bent = (a: number): V3[] => [
      [Math.sin((a / 2) * deg), -Math.cos((a / 2) * deg), 0],
      [-Math.sin((a / 2) * deg), -Math.cos((a / 2) * deg), 0],
    ]
  // For three equal bonds with angle A between them: sin(A / 2) = (√3 / 2) sin(tilt).
  const tilt = Math.asin(Math.sin(53.5 * deg) / (Math.sqrt(3) / 2)),
    tri = (t: number, off = 0): V3[] =>
      [0, 1, 2].map((i) => [Math.sin(t) * Math.cos(i * 120 * deg + off), -Math.cos(t), Math.sin(t) * Math.sin(i * 120 * deg + off)])
  mol(
    'co2',
    -3,
    1.45,
    'C',
    'O',
    [
      [1, 0, 0],
      [-1, 0, 0],
    ],
    true,
  )
  mol('h2o', 0, 1.6, 'O', 'H', bent(104.5))
  mol('nh3', 3, 1.6, 'N', 'H', tri(tilt, 0.5))
  mol('ch4', -3, -1.5, 'C', 'H', [[0, 1, 0], ...tri(70.53 * deg, 0.4)])
  mol(
    'bf3',
    0,
    -1.5,
    'B',
    'F',
    [90, 210, 330].map((a): V3 => [Math.cos(a * deg), Math.sin(a * deg), 0]),
  )
  mol('sf6', 3, -1.5, 'S', 'F', [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ])
  const update = (t: number) =>
    spin.forEach((g, i) => {
      g.rotation.y = 0.45 + Math.sin(t * 0.5 + i) * 0.7
    })
  update(0)
  return { group, update, at, camera: [0, 0.8, 10.4] }
}

export function machines(): Built {
  const group = new Group()
  group.position.y = -0.7
  put(group, box(10.4, 0.25, 3.6, 0.1), '#f7f5ff', [0, -0.13, 0])
  const wood = '#d59a5b',
    steel = mat('#9aa3b8', { roughness: 0.4, metalness: 0.35 }),
    load = '#ff7a59'
  put(group, cone(0.42, 0.75, 4), mat('#6a5bd6', { flatShading: true }), [-3.9, 0.37, 0], 'lever').rotation.y = Math.PI / 4
  const beam = new Group()
  beam.position.set(-3.9, 0.78, 0)
  group.add(beam)
  put(beam, box(2.4, 0.13, 0.5), wood, [0, 0, 0], 'lever')
  put(beam, box(0.5, 0.5, 0.5, 0.05), load, [-0.88, 0.32, 0], 'lever')
  put(beam, ball(0.2, 26), '#2bb3a3', [0.95, 0.27, 0], 'lever')
  const s = new Shape()
  s.moveTo(-1.25, 0)
  s.lineTo(1.1, 0)
  s.lineTo(1.1, 1.05)
  s.closePath()
  put(group, new ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: false }), wood, [-1.45, 0, -0.45], 'ramp')
  const slope = Math.atan(1.05 / 2.35),
    crate = put(group, box(0.5, 0.5, 0.5, 0.05), load, [0, 0, 0], 'ramp')
  crate.rotation.z = slope
  for (const x of [0.35, 1.75]) stick(group, [x, 0, 0], [x, 2.75, 0], 0.07, wood, 'pulley')
  stick(group, [0.25, 2.72, 0], [1.85, 2.72, 0], 0.08, wood, 'pulley')
  stick(group, [1.05, 2.72, 0], [1.05, 2.3, 0], 0.03, steel, 'pulley')
  const pul = put(group, new TorusGeometry(0.3, 0.09, 16, 48), '#6a5bd6', [1.05, 2.05, 0], 'pulley')
  put(pul, cyl(0.29, 0.29, 0.1, 36), '#a99cf5', [0, 0, 0], 'pulley').rotation.x = Math.PI / 2
  put(pul, box(0.4, 0.07, 0.13, 0.02), '#6a5bd6', [0, 0, 0], 'pulley')
  const rope = mat('#f1dfbd'),
    ropeA = put(group, cyl(0.025, 0.025, 1, 8), rope, [0.75, 1.5, 0], 'pulley'),
    ropeB = put(group, cyl(0.025, 0.025, 1, 8), rope, [1.35, 1.5, 0], 'pulley'),
    hang = put(group, box(0.46, 0.46, 0.46, 0.05), load, [0.75, 0.7, 0], 'pulley'),
    grip = put(group, ball(0.11, 18), '#2bb3a3', [1.35, 1, 0], 'pulley')
  const axle = new Group()
  axle.position.set(3, 0.62, 0)
  group.add(axle)
  for (const z of [-0.55, 0.55]) {
    put(axle, cyl(0.6, 0.6, 0.16, 48), '#4aa8ff', [0, 0, z], 'wheel').rotation.x = Math.PI / 2
    put(axle, cyl(0.42, 0.42, 0.18, 48), '#cfe8ff', [0, 0, z], 'wheel').rotation.x = Math.PI / 2
    for (const a of [0, 1.047, 2.094]) {
      const q = put(axle, box(0.82, 0.08, 0.2, 0.02), '#4aa8ff', [0, 0, z], 'wheel')
      q.rotation.z = a
    }
  }
  put(axle, cyl(0.1, 0.1, 1.6, 24), steel, [0, 0, 0], 'wheel').rotation.x = Math.PI / 2
  const scr = new Group()
  scr.position.set(4.5, 0.1, 0)
  group.add(scr)
  put(scr, cyl(0.15, 0.05, 1.7, 28), steel, [0, 0.95, 0], 'screw')
  put(
    scr,
    tube(
      Array.from({ length: 73 }, (_, i): V3 => {
        const u = i / 72,
          a = u * Math.PI * 2 * 6,
          r = 0.09 + u * 0.13
        return [Math.cos(a) * r, 0.2 + u * 1.45, Math.sin(a) * r]
      }),
      0.035,
      360,
    ),
    steel,
    [0, 0, 0],
    'screw',
  )
  put(scr, cyl(0.36, 0.3, 0.16, 36), steel, [0, 1.85, 0], 'screw')
  put(scr, box(0.5, 0.05, 0.08, 0.01), '#4b5266', [0, 1.93, 0], 'screw')
  arrow(group, [-2.95, 2.1, 0], [-2.95, 1.45, 0], '#e8364f', 'lever')
  arrow(group, [1.35, 0.8, 0.02], [1.35, 0.25, 0.02], '#e8364f', 'pulley')
  const update = (t: number) => {
    const w = Math.sin(t * 0.8)
    beam.rotation.z = w * 0.17
    const u = 0.5 + w * 0.32
    crate.position.set(-2.7 + u * 2.35 - Math.sin(slope) * 0.25, u * 1.05 + Math.cos(slope) * 0.25, 0)
    const y = w * 0.4
    hang.position.y = 0.95 + y
    grip.position.y = 1.15 - y
    ropeA.scale.y = 2.05 - (1.18 + y)
    ropeA.position.y = (2.05 + 1.18 + y) / 2
    ropeB.scale.y = 2.05 - (1.15 - y)
    ropeB.position.y = (2.05 + 1.15 - y) / 2
    pul.rotation.z = -y / 0.3
    axle.rotation.z = -t * 0.9
    scr.rotation.y = -t * 0.9
  }
  update(0)
  return {
    group,
    update,
    at: {
      lever: spot(group, -3.9, 0.55, 0.4),
      ramp: spot(group, -1.05, 0.35, 0.55),
      pulley: spot(group, 1.05, 2.05, 0.3),
      wheel: spot(group, 3, 0.62, 0.85),
      screw: spot(group, 4.5, 1.2, 0.35),
    },
    camera: [0.6, 3, 10.6],
    target: [0.2, 0.45, 0],
  }
}
