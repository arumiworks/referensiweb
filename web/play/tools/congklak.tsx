import { useEffect, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { MotionPress } from '../press.tsx'
import { TEAMS, TeamShape } from '../teams.tsx'
import type { PlayProps } from '../types.ts'

/** Holes 0 to 6 belong to team 0, 7 is their store, 8 to 14 belong to team 1, 15 is their store. */
export const START: number[] = Array.from({ length: 16 }, (_, i) => (i % 8 === 7 ? 0 : 7))
export const mine = (i: number, t: number) => (t === 0 ? i < 7 : i > 7 && i < 15)
export type Step = { b: number[]; at: number; hand: number }
/** Plays one turn: sow, relay from a filled hole, capture across from an empty own hole, extra turn on the own store. */
export function playTurn(b0: number[], from: number, t: number): { steps: Step[]; b: number[]; again: boolean } {
  const b = [...b0],
    store = t ? 15 : 7,
    other = t ? 7 : 15,
    steps: Step[] = []
  let hand = b[from]!,
    i = from
  b[from] = 0
  steps.push({ b: [...b], at: i, hand })
  while (hand > 0) {
    i = (i + 1) % 16
    if (i === other) continue
    b[i]!++
    hand--
    if (hand === 0 && i !== store && b[i]! > 1) {
      hand = b[i]!
      b[i] = 0
    }
    steps.push({ b: [...b], at: i, hand })
    if (steps.length > 600) break
  }
  if (i !== store && mine(i, t) && b[i] === 1) {
    const o = 14 - i
    if (b[o]! > 0) {
      b[store]! += b[o]! + 1
      b[o] = 0
      b[i] = 0
      steps.push({ b: [...b], at: store, hand: 0 })
    }
  }
  return { steps, b, again: i === store }
}
export default function Congklak({ setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [b, setB] = useState(START)
  const [turn, setTurn] = useState(0)
  const [at, setAt] = useState<Step | null>(null)
  useEffect(() => setStatus(`Giliran ${TEAMS[turn]!.name}`), [turn, setStatus])
  const seeds = (t: number, x = b) => x.reduce((s, v, i) => (mine(i, t) ? s + v : s), 0)
  const tap = (i: number) => {
    if (at || !mine(i, turn) || !b[i]) return
    const r = playTurn(b, i, turn),
      ms = r.steps.length > 40 ? 90 : 210
    r.steps.forEach((s, k) =>
      after(() => {
        setB(s.b)
        setAt(s)
      }, k * ms),
    )
    after(
      () => {
        setAt(null)
        const next = r.again && seeds(turn, r.b) ? turn : 1 - turn
        if ((!seeds(0, r.b) && !seeds(1, r.b)) || (!seeds(next, r.b) && !seeds(1 - next, r.b))) return end(r.b)
        if (!seeds(next, r.b)) return end(r.b)
        setTurn(next)
      },
      r.steps.length * ms + 300,
    )
  }
  const end = (x: number[]) => {
    const a = x[7]! + seeds(0, x),
      c = x[15]! + seeds(1, x)
    finish({ winners: a === c ? [0, 1] : [a > c ? 0 : 1], summary: `Biji di lumbung ${a} dan ${c}.` })
  }
  const hole = (i: number) => (
    <MotionPress
      key={i}
      onPress={() => tap(i)}
      disabled={!!at || !mine(i, turn) || !b[i]}
      animate={{ scale: at?.at === i ? 1.08 : 1 }}
      aria-label={`Lubang ${TEAMS[i < 7 ? 0 : 1]!.name}, ${b[i]} biji`}
      className={cn(
        'relative grid aspect-square min-h-0 w-full place-items-center rounded-full border-[0.3em] max-sm:border-[0.12em] bg-[#5b3a1a]',
        mine(i, turn) && !at && b[i] ? 'border-white' : at?.at === i ? 'border-[#f1c21b]' : 'border-[#7a5128]',
      )}
    >
      <span className="grid w-[62%] grid-cols-4 gap-[8%]">
        {Array.from({ length: Math.min(b[i]!, 12) }, (_, k) => (
          <span key={k} className="aspect-square rounded-full bg-[#fcf4d6]" />
        ))}
      </span>
      <b className="tnum absolute -bottom-[0.2em] bg-white px-[0.4em] text-[1.1em] font-semibold">{b[i]}</b>
    </MotionPress>
  )
  const store = (i: number, t: number) => (
    <div className="flex flex-col items-center justify-center gap-[0.6em] rounded-[3em] bg-[#5b3a1a] max-sm:rounded-[1em] text-white">
      <TeamShape team={t} color="#fff" className="size-[2em]" />
      <b className="tnum text-[2.6em] font-semibold">{b[i]}</b>
      <span className="max-sm:sr-only">Lumbung</span>
    </div>
  )
  return (
    <div className="grid h-full content-center gap-[1em] p-[1.2em]">
      <p className="text-center text-[1.3em]" role="status">
        {at ? `Biji di tangan: ${at.hand}` : `${TEAMS[turn]!.name}, pilih lubang di baris ${turn ? 'atas' : 'bawah'}.`}
      </p>
      <div className="grid grid-cols-[1fr_7.5fr_1fr] gap-[1em] rounded-[4em] bg-[#8a5a2b] p-[1.2em] max-sm:gap-[0.4em] max-sm:rounded-[1.5em] max-sm:p-[0.6em]">
        {store(15, 1)}
        <div className="grid gap-[1.4em]">
          <div className="grid grid-cols-7 gap-[0.7em] max-sm:gap-[0.2em]">{[14, 13, 12, 11, 10, 9, 8].map(hole)}</div>
          <div className="grid grid-cols-7 gap-[0.7em] max-sm:gap-[0.2em]">{[0, 1, 2, 3, 4, 5, 6].map(hole)}</div>
        </div>
        {store(7, 0)}
      </div>
      <p className="text-center text-muted-foreground">
        Biji terakhir di lumbung sendiri: main lagi. Di lubang berisi: ambil dan teruskan. Di lubang kosong milik sendiri: ambil biji di seberangnya.
      </p>
    </div>
  )
}
