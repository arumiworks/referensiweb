import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { useMotion } from '../../lib/motion.tsx'
import { QuestionText } from '../answer-pad.tsx'
import { useAfter, useFrame, useMaker, useMissed } from '../hooks.ts'
import { Press } from '../press.tsx'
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
  const gates = useMemo(() => {
    const wrong = q.options.filter((o) => o !== q.answer).slice(0, 2)
    return q.options.filter((o) => o === q.answer || wrong.includes(o))
  }, [q])
  const at = Math.min(lane, gates.length - 1)
  useEffect(() => setStatus(`Gerbang ${n + 1} dari ${TOTAL}`), [n, setStatus])
  const pass = () => {
    const ok = gates[at] === q.answer
    if (ok) right.current++
    else missed.add(q)
    setState(ok ? 'right' : 'wrong')
    after(
      () => {
        if (n + 1 === TOTAL) return finish({ summary: `${right.current} dari ${TOTAL} gerbang tepat.`, review: missed.list() })
        setN(n + 1)
        setQ(next())
        setY(0)
        setState('run')
      },
      ok ? 1000 : 2200,
    )
  }
  useFrame(
    (dt) => {
      const v = y + dt / SECONDS
      if (v >= 1) {
        setY(1)
        pass()
      } else setY(v)
    },
    state === 'run' && !still,
  )
  return (
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)]">
      <div className="px-[1.4em] py-[0.8em]">
        <QuestionText question={q} />
      </div>
      <div className="scenery relative min-h-0 overflow-hidden">
        <div className="ground absolute inset-x-0 bottom-0 h-[16%]" />
        <div className="mx-auto grid h-full max-w-[60em]" style={{ gridTemplateColumns: `repeat(${gates.length}, 1fr)` }}>
          {gates.map((g, i) => (
            <Press
              key={g}
              aria-label={`Jalur ${i + 1}: ${g}`}
              aria-pressed={at === i}
              onPress={() => state === 'run' && setLane(i)}
              className={cn('relative', at === i ? 'bg-[#fff7ea]/35' : 'bg-transparent')}
            >
              <span className="absolute inset-x-[8%] h-[0.45em] rounded-full bg-[#c49a62]" style={{ top: `${8 + y * 52}%` }} aria-hidden="true" />
              <span className="absolute bottom-[16%] left-[10%] w-[0.55em] rounded-full bg-[#e7c48a]" style={{ top: `${8 + y * 52}%` }} aria-hidden="true" />
              <span className="absolute right-[10%] bottom-[16%] w-[0.55em] rounded-full bg-[#e7c48a]" style={{ top: `${8 + y * 52}%` }} aria-hidden="true" />
              <span
                className={cn(
                  't-answer absolute inset-x-[6%] flex min-h-[3em] items-center justify-center rounded-[0.8em] border-[0.14em] border-[#fff7ea] bg-card px-[0.5em] text-center wrap-anywhere shadow-[0_0.16em_0_var(--color-border)]',
                  state !== 'run' && g === q.answer && 'border-correct bg-correct text-white',
                  state === 'wrong' && i === at && 'border-error bg-error-soft text-error line-through',
                )}
                style={{ top: `${3 + y * 52}%` }}
              >
                {g}
              </span>
            </Press>
          ))}
        </div>
        <motion.div className="pointer-events-none absolute bottom-[2%] left-0 h-[38%] w-full">
          <div className="relative mx-auto h-full max-w-[60em]">
            <motion.div
              className="absolute h-full w-[32%] -translate-x-1/2"
              animate={{ left: `${((at + 0.5) / gates.length) * 100}%`, y: state === 'right' ? ['0%', '-25%', '0%'] : 0 }}
              transition={{ duration: 0.25 }}
            >
              <Player team={0} className="absolute bottom-[22%] left-1/2 h-[72%] w-auto -translate-x-1/2" />
              <svg viewBox="0 0 120 90" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[48%] w-full" aria-hidden="true">
                <ellipse cx="28" cy="72" rx="16" ry="16" fill="#c49a62" />
                <ellipse cx="86" cy="72" rx="16" ry="16" fill="#c49a62" />
                <circle cx="28" cy="72" r="6" fill="#fff7ea" />
                <circle cx="86" cy="72" r="6" fill="#fff7ea" />
                <path d="M12 8h84v52H12z" fill="#1f63d6" />
                <path d="M18 8h64l14-8H36z" fill="#ffe0d4" />
                <rect x="96" y="28" width="20" height="8" rx="3" fill="#c49a62" />
                <rect x="12" y="42" width="84" height="18" rx="4" fill="#174aa3" />
              </svg>
            </motion.div>
          </div>
        </motion.div>
        {still && state === 'run' && (
          <Press onPress={pass} className="btn btn-main t-answer absolute right-[1em] bottom-[1em] min-h-[3em] px-[1.4em]">
            Lewati gerbang
          </Press>
        )}
        <p className="sr-only" aria-live="polite">
          {state === 'run' ? '' : state === 'right' ? 'Tepat.' : `Jawaban yang tepat: ${q.answer}.`}
        </p>
      </div>
    </div>
  )
}
