import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useAfter } from '../hooks.ts'
import { Tap } from '../press.tsx'
import type { PlayProps } from '../types.ts'
import { Bench } from '../ui.tsx'

export interface Pipe {
  kind: 'I' | 'L' | 'T'
  turn: number
}
/** Openings: 0 up, 1 right, 2 down, 3 left. */
const OPEN = { I: [0, 2], L: [0, 1], T: [0, 1, 3] }
export const opens = (p: Pipe) => OPEN[p.kind].map((d) => (d + p.turn) % 4)
const STEP = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const
/** Water enters at the top left from the left side and leaves at the bottom right to the right side. */
export function flow(g: Pipe[], s: number) {
  const wet = new Set<number>()
  if (!opens(g[0]!).includes(3)) return { wet, done: false }
  const q = [0]
  wet.add(0)
  while (q.length) {
    const i = q.pop()!
    for (const d of opens(g[i]!)) {
      const x = (i % s) + STEP[d]![0],
        y = Math.floor(i / s) + STEP[d]![1],
        j = y * s + x
      if (x < 0 || y < 0 || x >= s || y >= s || wet.has(j) || !opens(g[j]!).includes((d + 2) % 4)) continue
      wet.add(j)
      q.push(j)
    }
  }
  return { wet, done: wet.has(s * s - 1) && opens(g[s * s - 1]!).includes(1) }
}
/** Draws a random path first, so every board has a solution. */
export function board(s: number, r = Math.random): Pipe[] {
  const path = [0]
  const seen = new Set([0])
  const walk = (i: number): boolean => {
    if (i === s * s - 1) return true
    for (const d of [0, 1, 2, 3].sort(() => r() - 0.5)) {
      const x = (i % s) + STEP[d]![0],
        y = Math.floor(i / s) + STEP[d]![1],
        j = y * s + x
      if (x < 0 || y < 0 || x >= s || y >= s || seen.has(j)) continue
      seen.add(j)
      path.push(j)
      if (walk(j)) return true
      path.pop()
    }
    return false
  }
  walk(0)
  const g = Array.from({ length: s * s }, (): Pipe => ({ kind: (['I', 'L', 'T'] as const)[Math.floor(r() * 3)]!, turn: Math.floor(r() * 4) }))
  path.forEach((i, k) => {
    const dir = (a: number, b: number) => (b === a + 1 ? 1 : b === a - 1 ? 3 : b > a ? 2 : 0)
    const a = k ? dir(i, path[k - 1]!) : 3,
      b = k < path.length - 1 ? dir(i, path[k + 1]!) : 1
    g[i] = { kind: (a + 2) % 4 === b ? 'I' : r() < 0.2 ? 'T' : 'L', turn: Math.floor(r() * 4) }
  })
  return flow(g, s).done ? board(s, r) : g
}
const SIZES = [3, 4, 4, 5, 6]
export default function Pipes({ setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [n, setN] = useState(0)
  const s = SIZES[n]!
  const [g, setG] = useState(() => board(3))
  const [taps, setTaps] = useState(0)
  const f = flow(g, s)
  useEffect(() => setStatus(`Papan ${n + 1} dari ${SIZES.length}`), [n, setStatus])
  const tap = (i: number) => {
    if (f.done) return
    const x = g.map((p, k) => (k === i ? { ...p, turn: p.turn + 1 } : p))
    setG(x)
    setTaps(taps + 1)
    if (flow(x, s).done)
      after(() => {
        if (n + 1 === SIZES.length) finish({ summary: `Air mengalir di ${SIZES.length} papan dengan ${taps + 1} putaran pipa.` })
        else {
          setN(n + 1)
          setG(board(SIZES[n + 1]!))
        }
      }, 1500)
  }
  return (
    <Bench
      board={
        <svg viewBox={`-0.7 -0.1 ${s + 1.4} ${s + 0.2}`} className="size-full" role="group" aria-label="Papan pipa">
          <path d="M-0.7 0.5H0" stroke="#0f62fe" strokeWidth="0.24" />
          <path d={`M${s} ${s - 0.5}h0.7`} stroke={f.done ? '#0f62fe' : '#a8a8a8'} strokeWidth="0.24" />
          {g.map((p, i) => {
            const x = i % s,
              y = Math.floor(i / s),
              c = f.wet.has(i) ? '#0f62fe' : '#a8a8a8'
            return (
              <Tap
                as="g"
                key={`${n}-${i}`}
                role="button"
                tabIndex={0}
                aria-label={`Putar pipa baris ${y + 1} kolom ${x + 1}`}
                onKeyDown={(e: KeyboardEvent) => e.key === 'Enter' && tap(i)}
                onPress={() => tap(i)}
                style={{ cursor: 'pointer' }}
                transform={`translate(${x + 0.5} ${y + 0.5})`}
              >
                <rect x="-0.48" y="-0.48" width="0.96" height="0.96" rx="0.06" fill="#f4f4f4" stroke="#c6c6c6" strokeWidth="0.02" />
                <motion.g initial={false} animate={{ rotate: p.turn * 90 }} transition={{ duration: 0.18 }}>
                  <rect x="-0.5" y="-0.5" width="1" height="1" fill="none" />
                  {OPEN[p.kind].map((d) => (
                    <path key={d} d={`M0 0L${STEP[d]![0] * 0.48} ${STEP[d]![1] * 0.48}`} stroke={c} strokeWidth="0.24" strokeLinecap="round" />
                  ))}
                </motion.g>
              </Tap>
            )
          })}
        </svg>
      }
    >
      <p className="text-[1.3em] leading-snug">Sentuh pipa untuk memutarnya seperempat putaran. Alirkan air dari kiri atas ke kanan bawah.</p>
      <p>Diskusikan: berapa kali pipa ini perlu diputar 90 derajat supaya menghadap ke arah yang kamu mau?</p>
      <p role="status" className="text-[1.2em] font-medium">
        {f.done ? 'Airnya sampai.' : `${f.wet.size} pipa sudah terisi air`}
      </p>
    </Bench>
  )
}
