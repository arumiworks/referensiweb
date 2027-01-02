import { useEffect, useRef, useState } from 'react'
import { useAfter } from '../hooks.ts'
import { svgPoint } from '../svg.ts'
import type { PlayProps } from '../types.ts'
import { Act, Bench } from '../ui.tsx'

export const GRAPHS: { p: [number, number][]; e: [number, number][] }[] = [
  {
    p: [
      [20, 80],
      [80, 80],
      [50, 25],
    ],
    e: [
      [0, 1],
      [1, 2],
      [2, 0],
    ],
  },
  {
    p: [
      [20, 80],
      [80, 80],
      [80, 20],
      [20, 20],
    ],
    e: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 2],
    ],
  },
  {
    p: [
      [20, 85],
      [80, 85],
      [80, 45],
      [20, 45],
      [50, 12],
    ],
    e: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 2],
      [1, 3],
      [2, 4],
      [4, 3],
    ],
  },
  {
    p: [
      [50, 10],
      [88, 38],
      [74, 85],
      [26, 85],
      [12, 38],
    ],
    e: [
      [0, 2],
      [2, 4],
      [4, 1],
      [1, 3],
      [3, 0],
    ],
  },
  {
    p: [
      [15, 50],
      [50, 20],
      [50, 80],
      [85, 50],
      [50, 50],
    ],
    e: [
      [0, 1],
      [1, 3],
      [3, 2],
      [2, 0],
      [1, 4],
      [4, 2],
    ],
  },
  {
    p: [
      [20, 20],
      [50, 20],
      [80, 20],
      [20, 55],
      [50, 55],
      [80, 55],
      [50, 88],
    ],
    e: [
      [0, 1],
      [1, 2],
      [2, 5],
      [5, 4],
      [4, 3],
      [3, 0],
      [3, 6],
      [6, 5],
    ],
  },
]
/** Vertices with an odd number of lines. A one-stroke path exists when there are none or two. */
export const odd = (g: (typeof GRAPHS)[number]) => g.p.map((_, i) => i).filter((i) => g.e.filter((e) => e.includes(i)).length % 2)
export default function OneStroke({ setStatus, finish }: PlayProps) {
  const after = useAfter()
  const svg = useRef<SVGSVGElement>(null)
  const [n, setN] = useState(0)
  const g = GRAPHS[n]!
  const [path, setPath] = useState<number[]>([])
  const [tip, setTip] = useState(false)
  const down = useRef(false)
  const used = path.slice(1).map((v, i) => g.e.findIndex(([a, b]) => (a === path[i] && b === v) || (b === path[i] && a === v)))
  const done = used.length === g.e.length
  useEffect(() => setStatus(`Gambar ${n + 1} dari ${GRAPHS.length}`), [n, setStatus])
  const visit = (v: number) => {
    if (done || path.at(-1) === v) return
    if (!path.length) return setPath([v])
    const k = g.e.findIndex(([a, b], i) => !used.includes(i) && ((a === path.at(-1) && b === v) || (b === path.at(-1) && a === v)))
    if (k < 0) return
    setPath([...path, v])
    if (used.length + 1 === g.e.length)
      after(() => {
        if (n + 1 === GRAPHS.length) finish({ summary: `${GRAPHS.length} gambar selesai dalam satu garis.` })
        else {
          setN(n + 1)
          setPath([])
          setTip(false)
        }
      }, 1300)
  }
  const move = (e: React.PointerEvent) => {
    if (!down.current) return
    const p = svgPoint(e, svg.current)
    const v = g.p.findIndex(([x, y]) => Math.hypot(x - p.x, y - p.y) < 8)
    if (v >= 0) visit(v)
  }
  return (
    <Bench
      board={
        <svg
          ref={svg}
          viewBox="0 0 100 100"
          className="size-full touch-none"
          role="group"
          aria-label="Gambar satu garis"
          onPointerDown={(e) => {
            down.current = true
            move(e)
          }}
          onPointerMove={move}
          onPointerUp={() => {
            down.current = false
          }}
          onPointerLeave={() => {
            down.current = false
          }}
        >
          {g.e.map(([a, b], i) => (
            <line
              key={i}
              x1={g.p[a]![0]}
              y1={g.p[a]![1]}
              x2={g.p[b]![0]}
              y2={g.p[b]![1]}
              stroke={used.includes(i) ? '#161616' : '#c6c6c6'}
              strokeWidth={used.includes(i) ? 3 : 2}
              strokeLinecap="round"
            />
          ))}
          {g.p.map(([x, y], i) => (
            <g key={i} role="button" tabIndex={0} aria-label={`Titik ${i + 1}`} onKeyDown={(e) => e.key === 'Enter' && visit(i)}>
              <circle cx={x} cy={y} r="5" fill={path.at(-1) === i ? '#161616' : '#fff'} stroke="#161616" strokeWidth="1.2" />
              {tip && (
                <text x={x} y={y + 2} textAnchor="middle" fontSize="5.5" fontWeight="600" fill={path.at(-1) === i ? '#fff' : '#161616'}>
                  {g.e.filter((e) => e.includes(i)).length}
                </text>
              )}
            </g>
          ))}
        </svg>
      }
    >
      <p className="text-[1.3em] leading-snug">Lewati semua garis tepat satu kali tanpa mengangkat jari.</p>
      <Act quiet onPress={() => setPath(path.slice(0, -1))} disabled={!path.length || done}>
        Mundur satu garis
      </Act>
      <Act quiet onPress={() => setPath([])} disabled={!path.length || done}>
        Mulai lagi
      </Act>
      <Act quiet onPress={() => setTip(!tip)}>
        {tip ? 'Tutup petunjuk' : 'Petunjuk'}
      </Act>
      {tip && (
        <p>
          Angka di titik adalah jumlah garis yang bertemu di sana.{' '}
          {odd(g).length ? 'Mulailah dari titik dengan angka ganjil.' : 'Semua angkanya genap, jadi boleh mulai dari titik mana saja.'}
        </p>
      )}
      <p role="status" className="font-medium">
        {done ? 'Selesai dalam satu garis.' : `${used.length} dari ${g.e.length} garis`}
      </p>
    </Bench>
  )
}
