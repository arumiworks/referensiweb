import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { useAfter, useSize } from '../hooks.ts'
import { MotionPress, Press } from '../press.tsx'
import type { PlayProps } from '../types.ts'

const PER = 5
export default function Match({ ifp, setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [rounds] = useState(() => {
    const t = shuffle(ifp.terms, Math.random).slice(0, 10)
    const out: (typeof t)[] = []
    for (let i = 0; i < t.length; i += PER) out.push(t.slice(i, i + PER))
    if (out.length > 1 && out.at(-1)!.length < 3) out.pop()
    return out
  })
  const [n, setN] = useState(0)
  const pairs = rounds[n]!
  const [right, setRight] = useState(() =>
    shuffle(
      rounds[0]!.map((_, i) => i),
      Math.random,
    ),
  )
  const [picked, setPicked] = useState<number | null>(null)
  const [done, setDone] = useState<number[]>([])
  const [bad, setBad] = useState<number | null>(null)
  const slips = useRef(new Set<number>())
  const all = useRef(0)
  const missed = useRef<{ q: string; a: string }[]>([])
  const [box, size] = useSize<HTMLDivElement>()
  const L = useRef<(HTMLButtonElement | null)[]>([]),
    R = useRef<(HTMLButtonElement | null)[]>([])
  const [lines, setLines] = useState<{ x1: number; y1: number; x2: number; y2: number }[]>([])
  useEffect(() => setStatus(`Babak ${n + 1} dari ${rounds.length}`), [n, rounds, setStatus])
  useEffect(() => {
    const b = box.current?.getBoundingClientRect()
    if (!b) return
    setLines(
      done.map((i) => {
        const a = L.current[i]!.getBoundingClientRect(),
          c = R.current[i]!.getBoundingClientRect()
        return { x1: a.right - b.left, y1: a.top + a.height / 2 - b.top, x2: c.left - b.left, y2: c.top + c.height / 2 - b.top }
      }),
    )
  }, [done, size, box])
  const choose = (i: number) => {
    if (picked === null || done.includes(i)) return
    if (i !== picked) {
      slips.current.add(picked)
      missed.current.push({ q: pairs[picked]!.meaning, a: pairs[picked]!.term })
      setBad(i)
      after(() => setBad(null), 700)
      return
    }
    if (!slips.current.has(i)) all.current++
    const d = [...done, i]
    setDone(d)
    setPicked(null)
    if (d.length < pairs.length) return
    after(() => {
      if (n + 1 === rounds.length)
        return finish({
          summary: `${all.current} dari ${rounds.flat().length} pasangan tepat sekali coba.`,
          review: [...new Map(missed.current.map((m) => [m.a, m])).values()].slice(0, 5),
        })
      slips.current.clear()
      setLines([])
      setDone([])
      setRight(
        shuffle(
          rounds[n + 1]!.map((_, k) => k),
          Math.random,
        ),
      )
      setN(n + 1)
    }, 1400)
  }
  return (
    <div ref={box} className="relative grid h-full grid-cols-[1fr_1.5fr] gap-x-[12%] p-[1.2em] lg:px-[4em]">
      <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        {lines.map((l, i) => (
          <motion.line key={i} {...l} stroke="#161616" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
        ))}
      </svg>
      <div className="grid min-h-0 gap-[0.6em]" role="group" aria-label="Istilah">
        {pairs.map((p, i) => (
          <Press
            key={p.term}
            ref={(e) => {
              L.current[i] = e
            }}
            disabled={done.includes(i)}
            aria-pressed={picked === i}
            onPress={() => setPicked(i)}
            className={cn(
              'btn t-answer rounded-r-[1.6em] px-[0.8em] text-left wrap-anywhere',
              done.includes(i) ? 'btn-right' : picked === i ? 'btn-main' : 'btn-quiet',
            )}
          >
            {p.term}
          </Press>
        ))}
      </div>
      <div className="grid min-h-0 gap-[0.6em]" role="group" aria-label="Arti">
        {right.map((i) => (
          <MotionPress
            key={pairs[i]!.meaning}
            ref={(e) => {
              R.current[i] = e
            }}
            disabled={done.includes(i)}
            onPress={() => choose(i)}
            animate={bad === i ? { x: [0, -8, 8, 0] } : { x: 0 }}
            className={cn(
              'btn min-h-0 rounded-l-[1.6em] px-[0.9em] text-left text-[1.15em] leading-snug',
              done.includes(i) ? 'btn-quiet opacity-70' : bad === i ? 'btn-wrong' : 'btn-quiet',
            )}
          >
            {pairs[i]!.meaning}
          </MotionPress>
        ))}
      </div>
    </div>
  )
}
