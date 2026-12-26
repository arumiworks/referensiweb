import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { useMotion } from '../../lib/motion.tsx'
import { QuestionText } from '../answer-pad.tsx'
import { useAfter, useFrame, useMaker, useMissed } from '../hooks.ts'
import type { PlayProps } from '../types.ts'
import { Player } from './figures.tsx'

const TOTAL = 10
const SECONDS = 9
export default function Lane({ ifp, setStatus, finish }: PlayProps) {
  const next = useMaker(ifp)
  const missed = useMissed()
  const after = useAfter()
  const { still } = useMotion()
  const [n, setN] = useState(0)
  const [q, setQ] = useState(next)
  const [lane, setLane] = useState(1)
  const [y, setY] = useState(0)
  const [state, setState] = useState<'run' | 'right' | 'wrong'>('run')
  const right = useRef(0)
  // Three gates: the right answer and at most two wrong ones, in the shuffled order.
  const gates = useMemo(() => { const wrong = q.options.filter((o) => o !== q.answer).slice(0, 2); return q.options.filter((o) => o === q.answer || wrong.includes(o)) }, [q])
  const at = Math.min(lane, gates.length - 1)
  useEffect(() => setStatus(`Gerbang ${n + 1} dari ${TOTAL}`), [n, setStatus])
  const pass = () => {
    const ok = gates[at] === q.answer
    if (ok) right.current++; else missed.add(q)
    setState(ok ? 'right' : 'wrong')
    after(() => { if (n + 1 === TOTAL) return finish({ summary: `${right.current} dari ${TOTAL} gerbang tepat.`, review: missed.list() }); setN(n + 1); setQ(next()); setY(0); setState('run') }, ok ? 1000 : 2200)
  }
  useFrame((dt) => { const v = y + dt / SECONDS; if (v >= 1) { setY(1); pass() } else setY(v) }, state === 'run' && !still)
  return (
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)]">
      <div className="border-b border-line bg-surface px-[1.4em] py-[1em]"><QuestionText question={q} /></div>
      <div className="relative min-h-0 overflow-hidden">
        <div className="mx-auto grid h-full max-w-[60em]" style={{ gridTemplateColumns: `repeat(${gates.length}, 1fr)` }}>
          {gates.map((g, i) => (
            <button key={g} type="button" aria-label={`Jalur ${i + 1}: ${g}`} aria-pressed={at === i} onClick={() => state === 'run' && setLane(i)} className={cn('relative border-x border-dashed border-line-strong', at === i ? 'bg-surface' : 'bg-transparent')}>
              <span className={cn('t-answer absolute inset-x-[4%] flex min-h-[3em] items-center justify-center rounded-sm border-2 border-line-strong bg-surface px-[0.5em] text-center wrap-anywhere', state !== 'run' && g === q.answer && 'border-primary bg-primary text-on-primary', state === 'wrong' && i === at && 'border-error text-error line-through')} style={{ top: `${3 + y * 52}%` }}>{g}</span>
            </button>
          ))}
        </div>
        <motion.div className="pointer-events-none absolute bottom-[3%] left-0 h-[30%] w-full" >
          <div className="relative mx-auto h-full max-w-[60em]"><motion.div className="absolute h-full -translate-x-1/2" animate={{ left: `${((at + 0.5) / gates.length) * 100}%`, y: state === 'right' ? ['0%', '-25%', '0%'] : 0 }} transition={{ duration: 0.25 }}><Player team={0} className="h-full" /></motion.div></div>
        </motion.div>
        {still && state === 'run' && <button type="button" onClick={pass} className="t-answer absolute right-[1em] bottom-[1em] min-h-[3em] rounded-sm bg-primary px-[1.4em] text-on-primary">Lewati gerbang</button>}
        <p className="sr-only" aria-live="polite">{state === 'run' ? '' : state === 'right' ? 'Tepat.' : `Jawaban yang tepat: ${q.answer}.`}</p>
      </div>
    </div>
  )
}
