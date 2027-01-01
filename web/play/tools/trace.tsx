import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { Press } from '../press.tsx'
import { svgPoint } from '../svg.ts'
import type { PlayProps } from '../types.ts'
import { Act, Bench, Choice } from '../ui.tsx'

/** Strokes in writing order, on a 100 by 100 field. */
const LETTERS: Record<string, string[]> = {
  A: ['M50 10 20 90', 'M50 10 80 90', 'M31 60H69'],
  B: ['M25 10V90', 'M25 10H45Q72 10 72 30T45 50H25', 'M25 50H50Q78 50 78 70T50 90H25'],
  C: ['M78 25Q65 10 50 10 20 10 20 50T50 90Q65 90 78 75'],
  D: ['M25 10V90', 'M25 10H42Q80 10 80 50T42 90H25'],
  E: ['M28 10V90', 'M28 10H75', 'M28 50H65', 'M28 90H75'],
  F: ['M28 10V90', 'M28 10H75', 'M28 50H65'],
  G: ['M78 25Q65 10 50 10 20 10 20 50T50 90Q78 90 78 55H55'],
  H: ['M25 10V90', 'M75 10V90', 'M25 50H75'],
  I: ['M50 10V90'],
  J: ['M68 10V68Q68 90 47 90T25 70'],
  K: ['M27 10V90', 'M73 10 27 55', 'M42 41 75 90'],
  L: ['M28 10V90H75'],
  M: ['M18 90V10', 'M18 10 50 65 82 10', 'M82 10V90'],
  N: ['M25 90V10', 'M25 10 75 90', 'M75 90V10'],
  O: ['M50 10Q18 10 18 50T50 90 82 50 50 10'],
  P: ['M27 10V90', 'M27 10H48Q76 10 76 32T48 54H27'],
  Q: ['M50 10Q18 10 18 50T50 90 82 50 50 10', 'M58 65 82 92'],
  R: ['M27 10V90', 'M27 10H48Q76 10 76 31T48 52H27', 'M48 52 77 90'],
  S: ['M75 23Q66 10 50 10 27 10 27 30T50 50 75 70 50 90Q32 90 24 76'],
  T: ['M50 10V90', 'M20 10H80'],
  U: ['M23 10V60Q23 90 50 90T77 60V10'],
  V: ['M20 10 50 90 80 10'],
  W: ['M12 10 32 90 50 35 68 90 88 10'],
  X: ['M22 10 78 90', 'M78 10 22 90'],
  Y: ['M20 10 50 50', 'M80 10 50 50V90'],
  Z: ['M22 10H78L22 90H78'],
}
const DIGITS: Record<string, string[]> = {
  0: LETTERS.O!,
  1: ['M35 27 52 10V90'],
  2: ['M25 30Q27 10 50 10T75 32Q75 50 25 90H77'],
  3: ['M27 20Q35 10 50 10 73 10 73 30T47 48Q77 48 77 69T48 90Q30 90 23 77'],
  4: ['M60 10 20 65H80', 'M62 40V90'],
  5: ['M70 10H32L28 47Q38 39 50 39 77 39 77 64T50 90Q32 90 24 78'],
  6: ['M66 10Q24 32 24 65 24 90 50 90T76 66 50 43 26 62'],
  7: ['M23 10H77L42 90'],
  8: ['M50 48Q28 44 28 28T50 10 72 28 50 48Q76 54 76 70T50 90 24 70 50 48'],
  9: ['M74 35Q72 57 50 57T25 33 50 10 74 35Q74 70 45 90'],
}
const COUNT = 26
export default function Trace({ setStatus, finish }: PlayProps) {
  const after = useAfter()
  const svg = useRef<SVGSVGElement>(null),
    guide = useRef<SVGPathElement>(null)
  const [set, setSet] = useState<'huruf' | 'angka'>('huruf')
  const chars = set === 'huruf' ? LETTERS : DIGITS,
    keys = Object.keys(chars)
  const [c, setC] = useState('A')
  const [stroke, setStroke] = useState(0)
  const [hit, setHit] = useState(0)
  const [ink, setInk] = useState<string[]>([])
  const [ready, setReady] = useState<string[]>([])
  const down = useRef(false)
  const strokes = chars[c]!,
    done = stroke >= strokes.length
  useEffect(() => setStatus(`${ready.length} bentuk selesai`), [ready, setStatus])
  const at = (k: number) => {
    const g = guide.current
    if (!g) return { x: 0, y: 0 }
    return g.getPointAtLength((g.getTotalLength() * k) / COUNT)
  }
  const pick = (k: string) => {
    setC(k)
    setStroke(0)
    setHit(0)
    setInk([])
  }
  const move = (e: React.PointerEvent) => {
    if (!down.current || done) return
    const p = svgPoint(e, svg.current)
    setInk((l) => [...l.slice(0, -1), `${l.at(-1) ?? ''} ${p.x.toFixed(1)},${p.y.toFixed(1)}`])
    let k = hit
    while (k <= COUNT && Math.hypot(at(k).x - p.x, at(k).y - p.y) < 11) k++
    if (k > COUNT) {
      setHit(0)
      setStroke(stroke + 1)
      down.current = false
      if (stroke + 1 === strokes.length) {
        const r = [...new Set([...ready, c])]
        setReady(r)
        if (r.length >= 10) after(() => finish({ summary: `${r.length} bentuk selesai ditelusuri: ${r.join(', ')}.` }), 1300)
      }
    } else setHit(k)
  }
  const dot = guide.current && !done ? at(hit) : null
  const [, tick] = useState(0)
  useEffect(() => tick((v) => v + 1), [c, stroke, set])
  return (
    <Bench
      board={
        <svg
          ref={svg}
          viewBox="0 0 100 100"
          className="size-full touch-none"
          role="img"
          aria-label={`Bentuk ${c}`}
          onPointerDown={(e) => {
            down.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            setInk([...ink, ''])
            move(e)
          }}
          onPointerMove={move}
          onPointerUp={() => {
            down.current = false
          }}
        >
          {strokes.map((d, i) => (
            <path key={d} d={d} fill="none" stroke={i < stroke ? '#161616' : '#e0e0e0'} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {!done && <path ref={guide} d={strokes[stroke]} fill="none" stroke="#8d8d8d" strokeWidth="0.8" strokeDasharray="2 2.5" />}
          {!done && ink.map((p, i) => <polyline key={i} points={p} fill="none" stroke="#0f62fe" strokeWidth="4" strokeLinecap="round" opacity="0.6" />)}
          {dot && (
            <g transform={`translate(${dot.x} ${dot.y})`}>
              <circle r="4.6" fill="#161616" />
              <text y="1.8" fontSize="5" textAnchor="middle" fill="#fff" fontWeight="600">
                {stroke + 1}
              </text>
            </g>
          )}
        </svg>
      }
    >
      <p className="text-[1.3em] leading-snug">
        {done ? 'Selesai. Sebutkan benda yang diawali bentuk ini.' : 'Mulai dari titik hitam, lalu ikuti garis putus-putus.'}
      </p>
      <Choice
        label="Bentuk"
        value={set}
        options={[
          ['huruf', 'Huruf'],
          ['angka', 'Angka'],
        ]}
        onChange={(v) => {
          setSet(v)
          pick(v === 'huruf' ? 'A' : '1')
        }}
      />
      <div className="grid grid-cols-7 gap-[0.3em]">
        {keys.map((k) => (
          <Press
            key={k}
            aria-pressed={c === k}
            onPress={() => pick(k)}
            className={cn(
              'min-h-[2.4em] border text-[1.15em] font-medium',
              c === k ? 'border-ink bg-ink text-on-ink' : ready.includes(k) ? 'border-line bg-line' : 'border-line-strong bg-surface',
            )}
          >
            {k}
          </Press>
        ))}
      </div>
      <div className="flex gap-[0.5em]">
        <Act quiet onPress={() => pick(c)}>
          Ulangi
        </Act>
        <Act onPress={() => pick(keys[(keys.indexOf(c) + 1) % keys.length]!)}>Berikutnya</Act>
      </div>
    </Bench>
  )
}
