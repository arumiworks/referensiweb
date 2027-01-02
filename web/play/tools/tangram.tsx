import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { Press } from '../press.tsx'
import { svgPoint } from '../svg.ts'
import type { PlayProps } from '../types.ts'
import { Act, Bench } from '../ui.tsx'

export type Pt = [number, number]
export const PIECE_IDS = ['large-a', 'large-b', 'medium', 'small-a', 'small-b', 'square', 'para'] as const
export type PieceId = (typeof PIECE_IDS)[number]
export type Pose = { id: PieceId; flip: boolean; turn: number; x: number; y: number }
type Kind = 'large' | 'medium' | 'small' | 'square' | 'para'

const R = Math.SQRT2
const S = 2 * R
const EPS = 0.04
const KIND: Record<PieceId, Kind> = {
  'large-a': 'large',
  'large-b': 'large',
  medium: 'medium',
  'small-a': 'small',
  'small-b': 'small',
  square: 'square',
  para: 'para',
}
const SHAPE: Record<Kind, Pt[]> = {
  large: [
    [0, 0],
    [2, 0],
    [0, 2],
  ],
  medium: [
    [0, 0],
    [R, 0],
    [0, R],
  ],
  small: [
    [0, 0],
    [1, 0],
    [0, 1],
  ],
  square: [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ],
  para: [
    [0, 0],
    [1, 0],
    [2, 1],
    [1, 1],
  ],
}
const NAME: Record<PieceId, string> = {
  'large-a': 'Segitiga besar 1',
  'large-b': 'Segitiga besar 2',
  medium: 'Segitiga sedang',
  'small-a': 'Segitiga kecil 1',
  'small-b': 'Segitiga kecil 2',
  square: 'Persegi',
  para: 'Jajar genjang',
}
const FILL: Record<PieceId, string> = {
  'large-a': '#ff7a59',
  'large-b': '#ffc233',
  medium: '#2bb3a3',
  'small-a': '#4aa8ff',
  'small-b': '#8b6cf0',
  square: '#ff8fb1',
  para: '#7ac74f',
}

export type Figure = { name: string; outline: Pt[]; solution: Pose[] }
const pose = (id: PieceId, turn: number, x: number, y: number, flip = false): Pose => ({ id, flip, turn, x, y })

/** Figures the class lays. Each solution uses every piece once and fills the outline. */
export const FIGURES: Figure[] = [
  {
    name: 'Persegi',
    outline: [
      [0, 0],
      [S, 0],
      [S, S],
      [0, S],
    ],
    solution: [
      pose('large-a', 1, R, R),
      pose('large-b', 3, R, R),
      pose('medium', 2, S, 0),
      pose('square', 1, R, 0),
      pose('para', 1, 1.5 * R, 0.5 * R),
      pose('small-a', 5, 0.5 * R, 0.5 * R),
      pose('small-b', 7, R, R),
    ],
  },
  {
    name: 'Segitiga',
    outline: [
      [0, 0],
      [4, 0],
      [0, 4],
    ],
    solution: [
      pose('large-a', 0, 2, 0),
      pose('large-b', 0, 0, 2),
      pose('medium', 1, 1, 1),
      pose('square', 0, 0, 0),
      pose('para', 2, 2, 2, true),
      pose('small-a', 0, 0, 1),
      pose('small-b', 2, 2, 0),
    ],
  },
  {
    name: 'Persegi panjang',
    outline: [
      [0, 0],
      [4, 0],
      [4, 2],
      [0, 2],
    ],
    solution: [
      pose('large-a', 0, 0, 0),
      pose('large-b', 2, 4, 0),
      pose('medium', 1, 2, 0),
      pose('square', 0, 1, 1),
      pose('para', 0, 2, 1),
      pose('small-a', 4, 1, 2),
      pose('small-b', 6, 2, 2),
    ],
  },
  {
    name: 'Belah ketupat',
    outline: [
      [2, 0],
      [4, 2],
      [2, 4],
      [0, 2],
    ],
    solution: [
      pose('large-a', 0, 2, 2),
      pose('large-b', 2, 2, 2),
      pose('medium', 1, 2, 0),
      pose('square', 0, 1, 1),
      pose('para', 0, 2, 1),
      pose('small-a', 4, 1, 2),
      pose('small-b', 6, 2, 2),
    ],
  },
  {
    name: 'Jajar genjang',
    outline: [
      [0, 0],
      [4, 0],
      [6, 2],
      [2, 2],
    ],
    solution: [
      pose('large-a', 0, 2, 0),
      pose('large-b', 2, 2, 0),
      pose('medium', 1, 4, 0),
      pose('square', 0, 3, 1),
      pose('para', 0, 4, 1),
      pose('small-a', 4, 3, 2),
      pose('small-b', 6, 4, 2),
    ],
  },
  {
    name: 'Rumah',
    outline: [
      [0, 0],
      [4, 0],
      [4, 1],
      [2, 3],
      [0, 1],
    ],
    solution: [
      pose('large-a', 0, 1, 0),
      pose('large-b', 0, 2, 1),
      pose('medium', 7, 1, 2),
      pose('square', 0, 0, 0),
      pose('para', 0, 4, 0, true),
      pose('small-a', 2, 1, 1),
      pose('small-b', 4, 4, 1),
    ],
  },
  {
    name: 'Panah',
    outline: [
      [0, 1],
      [2, 1],
      [2, 0],
      [4, 2],
      [2, 4],
      [2, 3],
      [0, 3],
    ],
    solution: [
      pose('large-a', 0, 0, 1),
      pose('large-b', 0, 2, 2),
      pose('medium', 1, 2, 1),
      pose('square', 0, 1, 2),
      pose('para', 0, 2, 1),
      pose('small-a', 4, 1, 3),
      pose('small-b', 6, 2, 1),
    ],
  },
  {
    name: 'Perahu',
    outline: [
      [0, 1],
      [1, 0],
      [4, 0],
      [5, 1],
      [4, 2],
      [1, 2],
    ],
    solution: [
      pose('large-a', 0, 1, 0),
      pose('large-b', 4, 3, 2),
      pose('medium', 7, 0, 1),
      pose('square', 0, 3, 0),
      pose('para', 0, 5, 1, true),
      pose('small-a', 0, 3, 1),
      pose('small-b', 6, 4, 1),
    ],
  },
]

function xform([px, py]: Pt, flip: boolean, turn: number, x: number, y: number): Pt {
  if (flip) px = -px
  const a = (turn * Math.PI) / 4,
    c = Math.cos(a),
    s = Math.sin(a)
  return [px * c - py * s + x, px * s + py * c + y]
}
export function posePoly(p: Pose): Pt[] {
  return SHAPE[KIND[p.id]].map((q) => xform(q, p.flip, p.turn, p.x, p.y))
}
function area(poly: Pt[]) {
  let a = 0
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!,
      q = poly[(i + 1) % poly.length]!
    a += p[0] * q[1] - q[0] * p[1]
  }
  return a / 2
}
function pip(pt: Pt, poly: Pt[]) {
  let n = 0
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!,
      b = poly[j]!
    if (a[1] > pt[1] !== b[1] > pt[1] && pt[0] < ((b[0] - a[0]) * (pt[1] - a[1])) / (b[1] - a[1]) + a[0]) n++
  }
  return n % 2 === 1
}
function onEdge(pt: Pt, poly: Pt[]) {
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!,
      b = poly[(i + 1) % poly.length]!
    const vx = b[0] - a[0],
      vy = b[1] - a[1]
    const len2 = vx * vx + vy * vy || 1
    const t = Math.max(0, Math.min(1, ((pt[0] - a[0]) * vx + (pt[1] - a[1]) * vy) / len2))
    if (Math.hypot(a[0] + t * vx - pt[0], a[1] + t * vy - pt[1]) < 1e-3) return true
  }
  return false
}
const inOrOn = (pt: Pt, poly: Pt[]) => pip(pt, poly) || onEdge(pt, poly)
function inConvex(pt: Pt, poly: Pt[]) {
  const ccw = area(poly) > 0 ? poly : [...poly].reverse()
  for (let i = 0; i < ccw.length; i++) {
    const a = ccw[i]!,
      b = ccw[(i + 1) % ccw.length]!
    if ((b[0] - a[0]) * (pt[1] - a[1]) - (b[1] - a[1]) * (pt[0] - a[0]) < -1e-6) return false
  }
  return true
}
function clip(subject: Pt[], clipPoly: Pt[]): Pt[] {
  const cross = (a: Pt, b: Pt, p: Pt) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
  const hit = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
    const A1 = b[1] - a[1],
      B1 = a[0] - b[0],
      C1 = A1 * a[0] + B1 * a[1]
    const A2 = d[1] - c[1],
      B2 = c[0] - d[0],
      C2 = A2 * c[0] + B2 * c[1]
    const det = A1 * B2 - A2 * B1
    return Math.abs(det) < 1e-12 ? a : [(B2 * C1 - B1 * C2) / det, (A1 * C2 - A2 * C1) / det]
  }
  let out = subject
  const ccw = area(clipPoly) > 0 ? clipPoly : [...clipPoly].reverse()
  for (let i = 0; i < ccw.length; i++) {
    const a = ccw[i]!,
      b = ccw[(i + 1) % ccw.length]!
    const inp = out
    out = []
    if (!inp.length) break
    for (let j = 0; j < inp.length; j++) {
      const p = inp[j]!,
        q = inp[(j + 1) % inp.length]!
      const pin = cross(a, b, p) >= -1e-8,
        qin = cross(a, b, q) >= -1e-8
      if (pin && qin) out.push(q)
      else if (pin && !qin) out.push(hit(p, q, a, b))
      else if (!pin && qin) {
        out.push(hit(p, q, a, b))
        out.push(q)
      }
    }
  }
  return out
}
function overlapArea(a: Pt[], b: Pt[]) {
  const c = clip(area(a) > 0 ? a : [...a].reverse(), area(b) > 0 ? b : [...b].reverse())
  return c.length >= 3 ? Math.abs(area(c)) : 0
}
function bounds(poly: Pt[]) {
  const xs = poly.map((p) => p[0]),
    ys = poly.map((p) => p[1])
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }
}

/** True when the seven poses fill the outline and do not overlap. */
export function laid(outline: Pt[], poses: Pose[]) {
  if (poses.length !== PIECE_IDS.length) return false
  if (new Set(poses.map((p) => p.id)).size !== PIECE_IDS.length) return false
  const polys = poses.map(posePoly)
  for (let i = 0; i < polys.length; i++) for (let j = i + 1; j < polys.length; j++) if (overlapArea(polys[i]!, polys[j]!) > EPS) return false
  const box = bounds(outline)
  const step = 0.08
  for (let x = box.x0 + step / 2; x < box.x1; x += step)
    for (let y = box.y0 + step / 2; y < box.y1; y += step) {
      const pt: Pt = [x, y]
      const inside = pip(pt, outline)
      const hit = polys.some((p) => inConvex(pt, p))
      if (inside !== hit && !onEdge(pt, outline)) return false
    }
  return polys.every((p) => p.every((v) => inOrOn(v, outline)))
}

function centroid(poly: Pt[]): Pt {
  return [poly.reduce((s, p) => s + p[0], 0) / poly.length, poly.reduce((s, p) => s + p[1], 0) / poly.length]
}
function pathOf(poly: Pt[]) {
  return `${poly.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')}Z`
}
function startPose(id: PieceId): Pose {
  return { id, flip: false, turn: 0, x: 0, y: 0 }
}
function fitOutline(outline: Pt[]) {
  const b = bounds(outline)
  const w = b.x1 - b.x0,
    h = b.y1 - b.y0
  const scale = Math.min(15.6 / w, 8.2 / h)
  const ox = 9 - ((b.x0 + b.x1) / 2) * scale
  // Screen y grows downward, so the figure centre sits at 4.5 by adding the model centre.
  const oy = 4.5 + ((b.y0 + b.y1) / 2) * scale
  return { scale, ox, oy }
}
function toBoard(p: Pt, fit: { scale: number; ox: number; oy: number }): Pt {
  return [p[0] * fit.scale + fit.ox, fit.oy - p[1] * fit.scale]
}
function fromBoard(p: Pt, fit: { scale: number; ox: number; oy: number }): Pt {
  return [(p[0] - fit.ox) / fit.scale, (fit.oy - p[1]) / fit.scale]
}

function snapPose(cur: Pose, outline: Pt[], others: Pose[]) {
  const poly = posePoly(cur)
  const anchors = [...outline, ...others.flatMap(posePoly)]
  let best = cur,
    bestD = 0.32
  for (const v of poly)
    for (const a of anchors) {
      const d = Math.hypot(v[0] - a[0], v[1] - a[1])
      if (d < bestD) {
        bestD = d
        best = { ...cur, x: cur.x + a[0] - v[0], y: cur.y + a[1] - v[1] }
      }
    }
  return best
}

type Piece = Pose & { placed: boolean }
const fresh = (): Piece[] => PIECE_IDS.map((id) => ({ ...startPose(id), placed: false }))

export default function Tangram({ setStatus, finish }: PlayProps) {
  const after = useAfter()
  const svg = useRef<SVGSVGElement>(null)
  const [n, setN] = useState(0)
  const fig = FIGURES[n]!
  const fit = fitOutline(fig.outline)
  const [pieces, setPieces] = useState(fresh)
  const [pick, setPick] = useState<PieceId | null>(null)
  const drag = useRef<{ id: PieceId; dx: number; dy: number; moved: boolean } | null>(null)
  const live = useRef(pieces)
  live.current = pieces
  const placed = pieces.filter((p) => p.placed)
  const done = laid(
    fig.outline,
    placed.map(({ id, flip, turn, x, y }) => ({ id, flip, turn, x, y })),
  )
  useEffect(() => setStatus(`Gambar ${n + 1} dari ${FIGURES.length}`), [n, setStatus])
  useEffect(() => {
    if (!done) return
    after(() => {
      if (n + 1 === FIGURES.length) finish({ summary: `${FIGURES.length} gambar tertutup.` })
      else {
        setN(n + 1)
        setPieces(fresh())
        setPick(null)
      }
    }, 1300)
  }, [done, n, after, finish])

  const update = (id: PieceId, fn: (p: Piece) => Piece) => setPieces((all) => all.map((p) => (p.id === id ? fn(p) : p)))
  const selected = pieces.find((p) => p.id === pick)
  const turn = (d: number) => {
    if (!pick || done) return
    update(pick, (p) => ({ ...p, turn: (p.turn + d + 8) % 8 }))
  }
  const flip = () => {
    if (!pick || done) return
    update(pick, (p) => ({ ...p, flip: !p.flip }))
  }
  const lift = () => {
    if (!pick || done) return
    update(pick, (p) => ({ ...p, placed: false }))
  }
  const dropAt = (id: PieceId, at: Pt) => {
    const all = live.current
    const cur = all.find((p) => p.id === id)!
    const c = centroid(posePoly(cur))
    const moved = { ...cur, x: cur.x + at[0] - c[0], y: cur.y + at[1] - c[1], placed: true }
    const snapped = snapPose(
      moved,
      fig.outline,
      all.filter((p) => p.placed && p.id !== id),
    )
    update(id, () => ({ ...snapped, placed: true }))
  }
  const boardPoint = (e: React.PointerEvent) => fromBoard([svgPoint(e, svg.current).x, svgPoint(e, svg.current).y], fit)
  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current
    drag.current = null
    if (!d) {
      if (pick && !done) dropAt(pick, boardPoint(e))
      return
    }
    const all = live.current
    const cur = all.find((p) => p.id === d.id)
    if (!cur) return
    if (!d.moved) {
      setPick(d.id)
      return
    }
    const snapped = snapPose(
      cur,
      fig.outline,
      all.filter((p) => p.placed && p.id !== d.id),
    )
    update(d.id, () => ({ ...snapped, placed: true }))
  }

  const outline = fig.outline.map((p) => toBoard(p, fit))
  const trayY = 12.15
  return (
    <Bench
      board={
        <svg
          ref={svg}
          viewBox="0 0 18 13.7"
          className="size-full touch-none"
          role="group"
          aria-label={`Tangram ${fig.name}`}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d) return
            const at = boardPoint(e)
            d.moved = true
            update(d.id, (p) => {
              const cen = p.placed ? null : centroid(posePoly({ ...p, x: 0, y: 0 }))
              const dx = p.placed ? d.dx : cen![0]
              const dy = p.placed ? d.dy : cen![1]
              if (!p.placed) {
                d.dx = dx
                d.dy = dy
              }
              return { ...p, x: at[0] - dx, y: at[1] - dy, placed: true }
            })
          }}
          onPointerUp={endDrag}
        >
          <rect width="18" height="13.7" fill="#cfe8ff" />
          <path d={pathOf(outline)} fill="#fff7ea" stroke="#2b1d1a" strokeWidth="0.08" />
          {pieces
            .filter((p) => p.placed)
            .map((p) => {
              const poly = posePoly(p).map((q) => toBoard(q, fit))
              return (
                <path
                  key={p.id}
                  d={pathOf(poly)}
                  fill={FILL[p.id]}
                  stroke="#fff7ea"
                  strokeWidth="0.12"
                  role="button"
                  tabIndex={0}
                  aria-label={NAME[p.id]}
                  aria-pressed={pick === p.id}
                  onPointerDown={(e) => {
                    if (done) return
                    svg.current?.setPointerCapture(e.pointerId)
                    const at = boardPoint(e)
                    drag.current = { id: p.id, dx: at[0] - p.x, dy: at[1] - p.y, moved: false }
                    setPick(p.id)
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && setPick(p.id)}
                />
              )
            })}
          {pieces
            .filter((p) => !p.placed)
            .map((p, i) => {
              const local = posePoly({ ...p, x: 0, y: 0 })
              const c = centroid(local)
              const poly = local.map((q) => [1.35 + i * 2.4 + (q[0] - c[0]) * 1.05, trayY - (q[1] - c[1]) * 1.05] as Pt)
              return (
                <path
                  key={p.id}
                  d={pathOf(poly)}
                  fill={FILL[p.id]}
                  stroke={pick === p.id ? '#1f63d6' : '#fff7ea'}
                  strokeWidth={pick === p.id ? 0.16 : 0.1}
                  role="button"
                  tabIndex={0}
                  aria-label={NAME[p.id]}
                  aria-pressed={pick === p.id}
                  onPointerDown={(e) => {
                    if (done) return
                    setPick(p.id)
                    svg.current?.setPointerCapture(e.pointerId)
                    drag.current = { id: p.id, dx: 0, dy: 0, moved: false }
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && setPick(p.id)}
                />
              )
            })}
        </svg>
      }
    >
      <p className="text-[1.3em] leading-snug">Tutupi {fig.name.toLowerCase()} dengan tujuh keping. Keping boleh diputar dan dibalik.</p>
      <p className="font-display text-[1.5em] font-bold">{fig.name}</p>
      <div className="flex flex-wrap gap-[0.4em]" role="group" aria-label="Keping">
        {pieces.map((p) => (
          <Press
            key={p.id}
            aria-pressed={pick === p.id}
            aria-label={NAME[p.id]}
            onPress={() => setPick(p.id)}
            className={cn('btn grid min-h-[3.2em] min-w-[3.2em] place-items-center px-[0.35em]', pick === p.id ? 'btn-main' : 'btn-quiet')}
          >
            <svg viewBox="-1.4 -1.4 2.8 2.8" className="size-[2.6em]" aria-hidden="true">
              <path
                d={pathOf(posePoly({ ...p, x: 0, y: 0 }).map(([x, y]) => [x - 0.4, 0.4 - y] as Pt))}
                fill={FILL[p.id]}
                stroke="#fff7ea"
                strokeWidth="0.12"
              />
            </svg>
          </Press>
        ))}
      </div>
      <div className="flex flex-wrap gap-[0.4em]">
        <Act quiet onPress={() => turn(1)} disabled={!selected || done}>
          Putar
        </Act>
        <Act quiet onPress={flip} disabled={!selected || done}>
          Balik
        </Act>
        <Act quiet onPress={lift} disabled={!selected?.placed || done}>
          Angkat
        </Act>
      </div>
      <Act
        quiet
        onPress={() => {
          setPieces(fresh())
          setPick(null)
        }}
        disabled={done}
      >
        Susun ulang
      </Act>
      <p role="status" className="min-h-[1.4em] font-medium">
        {done
          ? 'Gambar tertutup.'
          : placed.length === 7
            ? 'Belum tertutup. Geser keping yang menonjol atau bertumpuk.'
            : `${placed.length} dari 7 keping di papan`}
      </p>
    </Bench>
  )
}
