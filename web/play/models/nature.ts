import {
  CircleGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  MeshStandardMaterial,
  RingGeometry,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  Vector2,
} from 'three'
import type { Built, V3 } from './kit.ts'
import { arrow, ball, box, cloud, cone, cyl, glow, leafShape, mat, pill, put, rnd, spot, tube, twoSided, worldMap } from './kit.ts'

export function earth(): Built {
  const group = new Group(),
    g = new Group()
  g.rotation.y = (3 * Math.PI) / 4
  group.add(g)
  const map = worldMap()
  if (map) {
    map.offset.x = 0.25
    map.repeat.x = 0.75
  }
  const layers = [
    ['crust', 2, 1.88, '#b9794a'],
    ['mantle', 1.88, 1.09, '#f2663b'],
    ['outer', 1.09, 0.4, '#ffb52e'],
  ] as const
  put(g, new SphereGeometry(2, 96, 64, 0, Math.PI * 1.5), map ? new MeshStandardMaterial({ map, roughness: 0.8 }) : mat('#2f7fd1'), [0, 0, 0], 'crust')
  for (const [id, r, inner, color] of layers)
    for (const turn of [Math.PI, Math.PI / 2]) {
      const f = put(
        g,
        new RingGeometry(inner, r, 64, 1, -Math.PI / 2, Math.PI),
        id === 'crust' ? twoSided(color) : new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.28, side: DoubleSide, roughness: 0.75 }),
        [0, 0, 0],
        id,
      )
      f.rotation.y = turn
      f.castShadow = false
    }
  put(g, ball(0.4, 48), glow('#fff2b0', 0.9), [0, 0, 0], 'inner')
  const on = (r: number, y: number) => spot(g, -r, y, -0.04)
  return { group, at: { crust: on(1.15, 1.54), mantle: on(1.45, 0.2), outer: on(0.74, -0.22), inner: spot(g, -0.28, 0.12, -0.28) }, camera: [0.4, 1.3, 6.4] }
}

export function volcano(): Built {
  const group = new Group()
  group.position.y = -0.5
  const prof: [number, number][] = [
    [3.1, 0],
    [2.3, 0.45],
    [1.5, 1.25],
    [0.85, 2.25],
    [0.5, 2.95],
    [0.3, 2.72],
    [0, 2.62],
  ]
  put(
    group,
    new LatheGeometry(
      prof.map(([x, y]) => new Vector2(x, y)),
      72,
      Math.PI / 2,
      Math.PI,
    ),
    mat('#7d5a4f', { side: DoubleSide, flatShading: true }),
    [0, 0, 0],
    'layers',
  )
  const face = (k: number) => {
    const s = new Shape()
    s.moveTo(-3.1 * k, 0)
    for (const [x, y] of [...prof].slice(0, 5)) s.lineTo(-x * k, y * k)
    s.lineTo(-0.3 * k, 2.72 * k)
    s.lineTo(0.3 * k, 2.72 * k)
    for (const [x, y] of [...prof].slice(0, 5).reverse()) s.lineTo(x * k, y * k)
    s.closePath()
    return new ShapeGeometry(s)
  }
  ;['#8a6152', '#c98d5e', '#6e4a42', '#b87a52', '#5c3d3a', '#a56a4a'].forEach((c, i) => {
    put(group, face(1 - i * 0.155), twoSided(c), [0, 0, 0.004 + i * 0.006], 'layers').castShadow = false
  })
  put(group, box(7, 0.85, 3.4, 0.08), '#9a7a5c', [0, -0.44, -1.7])
  put(group, box(7, 0.95, 3.4, 0.08), '#6f5648', [0, -1.35, -1.7])
  const magma = glow('#ff6a1f', 1.1),
    chamber = put(group, ball(1, 48), magma, [0, -1.25, -0.02], 'chamber')
  chamber.scale.set(1.25, 0.42, 0.4)
  put(
    group,
    tube(
      [
        [0, -1.1, 0.03],
        [0.05, 0.2, 0.05],
        [-0.04, 1.5, 0.05],
        [0, 2.7, 0],
      ],
      0.15,
    ),
    magma,
    [0, 0, 0],
    'vent',
  )
  put(
    group,
    tube(
      [
        [0.25, 2.85, -0.02],
        [0.72, 2.55, 0],
        [1.05, 1.98, 0.02],
        [1.62, 1.18, 0.03],
        [2.3, 0.55, 0.03],
        [2.75, 0.24, 0.05],
      ],
      0.1,
    ),
    glow('#ff8a2b', 1),
    [0, 0, 0],
    'lava',
  )
  const r = rnd(11),
    puffs = Array.from({ length: 26 }, (_, i) => {
      const o = put(group, ball(1, 18), mat(i % 3 ? '#8d8594' : '#6f6878', { roughness: 1, transparent: true }), [0, 0, 0], 'ash')
      return { o, k: i / 26, a: r() * 6.28, d: r() }
    })
  for (const [x, z, k] of [
    [-2.7, -0.9, 0.5],
    [-2.9, -1.8, 0.62],
    [2.9, -1.1, 0.55],
    [2.5, -2.3, 0.6],
    [-2.2, -2.5, 0.5],
  ] as V3[]) {
    put(group, cone(0.24 * k * 2, 0.9 * k * 1.6, 9), mat('#3f8f5b', { flatShading: true }), [x, 0.4 * k * 2, z])
  }
  const update = (t: number) => {
    for (const p of puffs) {
      const u = (p.k + t * 0.07) % 1
      p.o.position.set(Math.cos(p.a) * u * (0.35 + p.d * 0.8) + u * u * 0.6, 2.9 + u * 2.1, -0.2 + Math.sin(p.a) * u * 0.6)
      p.o.scale.setScalar(0.12 + u * 0.42)
      ;(p.o.material as MeshStandardMaterial).opacity = 1 - u ** 3
    }
    magma.emissiveIntensity = 1.1 + Math.sin(t * 2) * 0.2
  }
  update(0)
  return {
    group,
    update,
    at: {
      chamber: spot(group, 0.6, -1.25, 0.42),
      vent: spot(group, 0, 0.7, 0.24),
      crater: spot(group, -0.4, 2.85, 0.05),
      lava: spot(group, 1.62, 1.2, 0.16),
      ash: spot(group, 0.35, 4.1, 0.2),
      layers: spot(group, -1.75, 0.1, 0.08),
    },
    camera: [1.2, 2.4, 9.6],
    target: [0, 0.8, 0],
  }
}

export function plant(): Built {
  const group = new Group()
  group.position.y = -0.35
  put(group, box(3.8, 1.75, 1.9, 0.14), '#8a5a3c', [0, -1.2, -1])
  put(group, box(3.84, 0.24, 1.94, 0.1), '#5fae5f', [0, -0.34, -1])
  const r = rnd(5)
  for (let i = 0; i < 16; i++) put(group, ball(0.05 + r() * 0.07, 10), i % 2 ? '#b98a63' : '#6e4530', [-1.7 + r() * 3.4, -1.95 + r() * 1.3, -0.06])
  const root = mat('#f1dfbd')
  for (const p of [
    [
      [0, -0.3, -0.1],
      [0.02, -1, 0.03],
      [-0.05, -1.85, 0.04],
    ],
    [
      [0, -0.5, 0],
      [0.5, -0.85, 0.04],
      [0.95, -1.5, 0.04],
    ],
    [
      [0, -0.5, 0],
      [-0.55, -0.8, 0.04],
      [-1.05, -1.35, 0.04],
    ],
    [
      [0, -0.9, 0.02],
      [0.35, -1.25, 0.05],
      [0.45, -1.85, 0.05],
    ],
    [
      [0, -0.8, 0.02],
      [-0.3, -1.2, 0.05],
      [-0.55, -1.85, 0.05],
    ],
    [
      [0.5, -0.85, 0.04],
      [0.9, -0.85, 0.05],
      [1.35, -1.1, 0.05],
    ],
    [
      [-0.55, -0.8, 0.04],
      [-0.95, -0.75, 0.05],
      [-1.45, -0.95, 0.05],
    ],
  ] as V3[][])
    put(group, tube(p, 0.045), root, [0, 0, 0], 'root')
  const green = mat('#4fa05a')
  put(
    group,
    tube(
      [
        [0, -0.35, -0.12],
        [0.08, 0.7, -0.15],
        [-0.06, 1.8, -0.12],
        [0.05, 2.9, -0.1],
      ],
      0.085,
    ),
    green,
    [0, 0, 0],
    'stem',
  )
  const leafGeo = new ExtrudeGeometry(leafShape(0.34, 1.05), {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 16,
  })
  const leaf = (at: V3, turn: number, tilt: number, k = 1, c = '#5cb85f') => {
    const g = new Group()
    g.position.set(...at)
    g.rotation.y = turn
    const l = put(g, leafGeo, mat(c), [0, 0, 0], 'leaf')
    l.rotation.x = tilt
    l.scale.setScalar(k)
    put(
      l,
      tube(
        [
          [0, 0.02, 0.05],
          [0, 0.5, 0.06],
          [0, 0.98, 0.05],
        ],
        0.012,
      ),
      '#3f8a48',
      [0, 0, 0],
      'leaf',
    )
    group.add(g)
  }
  leaf([0.04, 0.5, -0.12], 1.3, 1.15, 1.1)
  leaf([0.04, 0.75, -0.12], -1.4, 1.1, 1.15, '#4fae57')
  leaf([0, 1.35, -0.12], 0.7, 1.1, 1)
  leaf([-0.03, 1.6, -0.12], -0.9, 1.05, 1.05, '#4fae57')
  leaf([0, 2.2, -0.1], 1.7, 1, 0.85)
  leaf([0.02, 2.45, -0.1], -1.9, 0.95, 0.8, '#6cc56c')
  leaf([0.05, 2.85, -0.1], 0.2, 0.7, 0.6, '#7bd07a')
  leaf([0, 1.0, -0.12], 3, 1.1, 0.9)
  const fruit = (at: V3, k: number, c: string) => {
    put(group, ball(k, 32), mat(c, { roughness: 0.35 }), at, 'fruit').scale.y = 0.9
    for (let i = 0; i < 5; i++) {
      const s = put(
        group,
        cone(k * 0.13, k * 0.7, 6),
        green,
        [at[0] + Math.cos(i * 1.257) * k * 0.3, at[1] + k * 0.86, at[2] + Math.sin(i * 1.257) * k * 0.3],
        'fruit',
      )
      s.rotation.set(Math.sin(i * 1.257) * 1.3, 0, -Math.cos(i * 1.257) * 1.3)
    }
  }
  put(
    group,
    tube(
      [
        [0, 1.75, -0.1],
        [0.4, 1.85, 0.15],
        [0.62, 1.55, 0.3],
      ],
      0.035,
    ),
    green,
    [0, 0, 0],
    'stem',
  )
  fruit([0.64, 1.2, 0.32], 0.33, '#f0503c')
  fruit([1.05, 1.52, 0.1], 0.22, '#f59a3c')
  put(
    group,
    tube(
      [
        [0.4, 1.83, 0.14],
        [0.8, 1.95, 0.14],
        [1.05, 1.75, 0.1],
      ],
      0.03,
    ),
    green,
    [0, 0, 0],
    'stem',
  )
  put(
    group,
    tube(
      [
        [0, 2.35, -0.1],
        [-0.4, 2.6, 0.1],
        [-0.62, 2.72, 0.25],
      ],
      0.03,
    ),
    green,
    [0, 0, 0],
    'stem',
  )
  const fl = new Group()
  fl.position.set(-0.64, 2.74, 0.28)
  fl.rotation.set(0.35, -0.35, 0)
  group.add(fl)
  for (let i = 0; i < 6; i++) {
    const q = put(
      fl,
      new ExtrudeGeometry(leafShape(0.1, 0.34), { depth: 0.015, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 }),
      '#ffd23f',
      [0, 0, 0],
      'flower',
    )
    q.rotation.z = (i * Math.PI) / 3
  }
  const heart = put(fl, cone(0.08, 0.2, 20), '#f5a623', [0, 0, 0.1], 'flower')
  heart.rotation.x = Math.PI / 2
  return {
    group,
    at: {
      root: spot(group, 0.62, -1.02, 0.12),
      stem: spot(group, 0.02, 0.15, 0.02),
      leaf: spot(group, -0.8, 1.05, 0.1),
      flower: spot(group, -0.64, 2.74, 0.4),
      fruit: spot(group, 0.64, 1.2, 0.66),
    },
    camera: [1.4, 1.9, 7.4],
    target: [0, 0.45, 0],
  }
}

export function waterCycle(): Built {
  const group = new Group()
  group.position.y = -0.6
  put(group, box(3.4, 0.9, 4.2, 0.1), mat('#2f8fe0', { roughness: 0.25 }), [-2.1, -0.15, 0])
  put(group, box(7.6, 0.6, 4.2, 0.1), '#b98a5e', [0, -0.85, 0])
  put(group, box(4.3, 1.2, 4.2, 0.12), '#c89a6b', [1.65, -0.1, 0])
  put(group, box(4.34, 0.26, 4.24, 0.1), '#7cc56a', [1.65, 0.5, 0])
  const rock = mat('#5fa866', { flatShading: true }),
    peak = mat('#a9a18f', { flatShading: true })
  for (const [x, z, h, w] of [
    [2.3, -0.9, 2.3, 1.25],
    [3, 0.1, 1.6, 0.9],
    [1.4, -1.35, 1.5, 0.95],
  ] as const) {
    put(group, cone(w, h, 8), rock, [x, 0.6 + h / 2, z])
    put(group, cone(w * 0.36, h * 0.36, 8), peak, [x, 0.6 + h * 0.825, z])
  }
  const tree = (x: number, z: number, k: number) => {
    put(group, cyl(0.05 * k, 0.07 * k, 0.4 * k, 10), '#8a5a3c', [x, 0.8, z])
    for (const [y, r] of [
      [1.15, 0.34],
      [1.42, 0.26],
    ] as const)
      put(group, ball(r * k, 18), '#3f9d5a', [x, 0.62 + (y - 0.6) * k, z], 'transpiration')
  }
  tree(0.35, 1.2, 1.15)
  tree(0.85, 1.55, 0.9)
  tree(0.2, 0.45, 0.85)
  put(
    group,
    tube(
      [
        [2.1, 1.35, 0.05],
        [1.9, 0.72, 0.6],
        [1.2, 0.66, 0.75],
        [0.7, 0.66, 0.1],
        [0.1, 0.66, -0.2],
        [-0.42, 0.45, -0.1],
      ],
      0.11,
    ),
    mat('#4db1f5', { roughness: 0.2 }),
    [0, 0, 0],
    'runoff',
  )
  put(group, ball(0.55, 40), glow('#ffc93c', 0.9), [-3.1, 3.7, -1.2])
  const c1 = cloud(group, [2.1, 3.75, -0.4], 1.05, '#cfd8e6', 'condensation'),
    c2 = cloud(group, [-0.6, 3.95, -0.6], 0.72, '#ffffff', 'condensation')
  const r = rnd(3),
    drop = mat('#3aa0f3', { roughness: 0.2 }),
    rain = Array.from({ length: 30 }, () => ({
      o: put(group, pill(0.022, 0.12), drop, [0, 0, 0], 'precipitation'),
      x: 1.2 + r() * 1.9,
      z: -1.1 + r() * 1.5,
      k: r(),
    }))
  const steam = mat('#ffffff', { transparent: true, opacity: 0.8 }),
    vapour = Array.from({ length: 16 }, () => ({
      o: put(group, ball(0.07, 12), steam, [0, 0, 0], 'evaporation'),
      x: -3.2 + r() * 2.1,
      z: -1.4 + r() * 2.8,
      k: r(),
    })),
    leafy = Array.from({ length: 7 }, () => ({
      o: put(group, ball(0.05, 12), steam, [0, 0, 0], 'transpiration'),
      x: 0.1 + r() * 0.9,
      z: 0.5 + r() * 1.1,
      k: r(),
    }))
  for (const x of [-2.9, -2.1, -1.3]) arrow(group, [x, 0.6, 1.3], [x + 0.15, 1.6, 1.2], '#ff8a3c', 'evaporation', 0.045)
  for (const x of [1.3, 2.2, 3.1]) arrow(group, [x, 0.2, 2.16], [x, -0.65, 2.16], '#2f7fd1', 'infiltration', 0.045)
  const update = (t: number) => {
    for (const d of rain) {
      const u = (d.k + t * 0.55) % 1
      d.o.position.set(d.x, 3.3 - u * 2.5, d.z)
    }
    for (const v of vapour) {
      const u = (v.k + t * 0.1) % 1
      v.o.position.set(v.x + u * 0.9, 0.35 + u * 3, v.z * (1 - u * 0.5))
      v.o.scale.setScalar(0.5 + u)
    }
    for (const v of leafy) {
      const u = (v.k + t * 0.14) % 1
      v.o.position.set(v.x, 1.6 + u * 1.5, v.z)
      v.o.scale.setScalar(0.5 + u)
    }
    c1.position.x = 2.1 + Math.sin(t * 0.3) * 0.08
    c2.position.x = -0.6 + Math.sin(t * 0.22) * 0.2
  }
  update(0)
  return {
    group,
    update,
    at: {
      evaporation: spot(group, -2.1, 1.45, 1.35),
      condensation: spot(group, -0.6, 3.95, 0),
      precipitation: spot(group, 1.55, 2.6, 0.4),
      runoff: spot(group, 1.35, 0.8, 0.85),
      infiltration: spot(group, 2.2, -0.2, 2.3),
      transpiration: spot(group, 0.35, 1.75, 1.35),
    },
    camera: [1, 3.6, 10.2],
    target: [0, 1.1, 0],
  }
}

export function butterfly(): Built {
  const group = new Group(),
    wood = mat('#9a6b45'),
    green = '#6cc56c'
  group.position.y = 0.1
  put(
    group,
    tube(
      [
        [-4.4, 0.1, 0],
        [-2, 0.32, 0],
        [0.4, 0.2, 0],
        [2.4, 0.45, 0],
        [4.4, 0.3, 0],
      ],
      0.13,
    ),
    wood,
  )
  const leafGeo = (w: number, h: number) =>
    new ExtrudeGeometry(leafShape(w, h), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 18 })
  const leaf = (at: V3, rot: V3, w: number, h: number, c = green) => {
    const l = put(group, leafGeo(w, h), c, at)
    l.rotation.set(...rot)
    put(
      l,
      tube(
        [
          [0, 0.05, 0.08],
          [0, h * 0.5, 0.09],
          [0, h * 0.94, 0.08],
        ],
        0.02,
      ),
      '#4a9d50',
    )
    return l
  }
  leaf([-3.3, 0.25, 0.05], [-0.9, 0, 0.35], 0.75, 1.9)
  leaf([-1.35, 0.3, 0.05], [-1.05, 0, -0.5], 0.85, 2.1, '#5cb85f')
  leaf([3.6, 0.3, 0], [-0.5, 0, -0.9], 0.5, 1.3)
  leaf([0.7, 0.2, 0], [-0.4, 0, 0.5], 0.42, 1.1, '#7bd07a')
  const r = rnd(9)
  for (let i = 0; i < 9; i++) {
    const a = i * 0.9,
      d = i ? 0.16 + r() * 0.14 : 0
    put(
      group,
      ball(0.095, 18),
      mat('#fff6d6', { roughness: 0.4 }),
      [-3.62 + Math.cos(a) * d, 0.98 + Math.sin(a) * d * 0.62, 0.62 - Math.sin(a) * d * 0.7],
      'egg',
    ).scale.y = 1.2
  }
  const seg = Array.from({ length: 8 }, (_, i) =>
    put(group, ball(i === 7 ? 0.25 : 0.215, 26), i === 7 ? '#ffb03a' : i % 2 ? '#a5d63f' : '#7fc241', [0, 0, 0], 'larva'),
  )
  const head = seg[7]!
  for (const s of [-1, 1]) {
    put(head, ball(0.05, 14), '#161616', [0.17, 0.07, s * 0.12], 'larva')
    const f = put(head, pill(0.014, 0.18), '#161616', [0.08, 0.29, s * 0.09], 'larva')
    f.rotation.set(s * 0.3, 0, -0.3)
  }
  const shell = put(
    group,
    new LatheGeometry(
      [
        [0, 0],
        [0.09, -0.06],
        [0.26, -0.3],
        [0.33, -0.62],
        [0.28, -0.98],
        [0.14, -1.28],
        [0, -1.4],
      ].map(([x, y]) => new Vector2(x, y)),
      14,
    ),
    mat('#b9c96a', { flatShading: true }),
    [1.65, 0.28, 0.06],
    'pupa',
  )
  for (const y of [-0.42, -0.62, -0.82]) {
    const ring = put(shell, cyl(0.325, 0.325, 0.03, 28), '#d7a93a', [0, y, 0], 'pupa')
    if (y === -0.82) ring.scale.set(0.96, 1, 0.96)
    if (y === -0.42) ring.scale.set(0.9, 1, 0.9)
  }
  const fly = new Group()
  fly.position.set(3.3, 1.75, 0.5)
  fly.rotation.set(0.5, -0.5, 0.12)
  group.add(fly)
  put(fly, pill(0.075, 0.62), '#3b2a3f', [0, 0, 0], 'adult')
  put(fly, ball(0.12, 20), '#3b2a3f', [0, 0.46, 0], 'adult')
  for (const s of [-1, 1]) {
    const f = put(fly, pill(0.012, 0.32), '#3b2a3f', [s * 0.12, 0.7, 0], 'adult')
    f.rotation.z = -s * 0.5
  }
  const wing = (up: boolean) => {
    const s = new Shape()
    if (up) {
      s.moveTo(0, 0)
      s.bezierCurveTo(0.2, 0.7, 0.9, 1.15, 1.15, 0.85)
      s.bezierCurveTo(1.35, 0.55, 0.8, 0.02, 0, 0)
    } else {
      s.moveTo(0, 0)
      s.bezierCurveTo(0.7, 0, 1, -0.35, 0.75, -0.72)
      s.bezierCurveTo(0.5, -1, 0.12, -0.5, 0, 0)
    }
    return new ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 18 })
  }
  const wings = [-1, 1].map((s) => {
    const w = new Group()
    w.scale.x = s
    for (const up of [true, false]) {
      put(w, wing(up), twoSided(up ? '#ff7f3f' : '#ffb347'), [0.04, up ? 0.08 : 0, 0], 'adult')
      const spotAt: V3 = up ? [0.82, 0.72, 0.05] : [0.6, -0.5, 0.05]
      put(w, new CircleGeometry(0.13, 24), twoSided('#ffffff'), spotAt, 'adult').castShadow = false
      put(w, new CircleGeometry(0.07, 24), twoSided('#3b2a3f'), [spotAt[0], spotAt[1], 0.056], 'adult').castShadow = false
    }
    fly.add(w)
    return { w, s }
  })
  const update = (t: number) => {
    seg.forEach((o, i) => {
      const w = Math.sin(t * 2.2 - i * 0.7) * 0.07
      o.position.set(-1.85 + i * 0.27, 0.72 + i * 0.02 + Math.max(0, w) * 1.4, 0.72)
    })
    for (const { w, s } of wings) w.rotation.y = s * (-0.35 - Math.sin(t * 5) * 0.4)
    fly.position.y = 1.75 + Math.sin(t * 1.6) * 0.09
    shell.rotation.z = Math.sin(t * 1.3) * 0.04
  }
  update(0)
  return {
    group,
    update,
    at: { egg: spot(group, -3.62, 1.12, 0.75), larva: spot(group, -0.95, 1.05, 0.9), pupa: spot(group, 1.65, -0.42, 0.42), adult: spot(fly, 0, 0.1, 0.14) },
    camera: [0.4, 2.2, 9],
    target: [0, 0.55, 0],
  }
}
