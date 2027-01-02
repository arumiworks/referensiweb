import { AnimatePresence } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { useMotion } from '../../lib/motion.tsx'
import { QuestionText } from '../answer-pad.tsx'
import { useAfter, useMaker, useMissed } from '../hooks.ts'
import { MotionPress } from '../press.tsx'
import type { PlayProps } from '../types.ts'

const TOTAL = 10
const TINT = ['#6929c4', '#ba4e00', '#007d79', '#d02670']
export default function Balloon({ ifp, setStatus, finish }: PlayProps) {
  const next = useMaker(ifp)
  const missed = useMissed()
  const after = useAfter()
  const { still } = useMotion()
  const [n, setN] = useState(0)
  const [q, setQ] = useState(next)
  const [popped, setPopped] = useState<string[]>([])
  const right = useRef(0)
  useEffect(() => setStatus(`Soal ${n + 1} dari ${TOTAL}`), [n, setStatus])
  const solved = popped.includes(q.answer)
  const tap = (o: string) => {
    if (solved || popped.includes(o)) return
    if (o !== q.answer) {
      missed.add(q)
      setPopped([...popped, o])
      return
    }
    if (!popped.length) right.current++
    setPopped([...popped, o])
    after(() => {
      if (n + 1 === TOTAL) finish({ summary: `${right.current} dari ${TOTAL} tepat pada sentuhan pertama.`, review: missed.list() })
      else {
        setN(n + 1)
        setQ(next())
        setPopped([])
      }
    }, 1300)
  }
  return (
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)]">
      <div className="px-[1.4em] py-[0.6em]">
        <QuestionText question={q} />
      </div>
      <div className="scenery relative min-h-0 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-[18%] ground" />
        <div className="absolute inset-x-0 bottom-[16%] flex h-[14%] items-end justify-around px-[4%]" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="h-full w-[12%] rounded-t-[0.4em] bg-[#c9844a]"
              style={{ clipPath: 'polygon(0 38%, 50% 0, 100% 38%, 100% 100%, 0 100%)' }}
            />
          ))}
        </div>
        <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${q.options.length}, 1fr)` }}>
          {q.options.map((o, i) => (
            <div key={`${n}-${o}`} className="relative">
              <AnimatePresence>
                {!popped.includes(o) && (
                  <MotionPress
                    onPress={() => tap(o)}
                    aria-label={o}
                    className="absolute inset-x-[6%] mx-auto flex h-[48%] max-w-[15em] flex-col items-center"
                    style={{ top: still ? '15%' : undefined }}
                    initial={still ? { opacity: 0 } : { top: '100%' }}
                    animate={still ? { opacity: 1 } : { top: solved ? '-70%' : ['100%', '-65%'] }}
                    exit={{ scale: 1.35, opacity: 0, transition: { duration: 0.18 } }}
                    transition={still ? {} : solved ? { duration: 0.9 } : { duration: 13 + (i % 3) * 2, repeat: Infinity, ease: 'linear', delay: i * 0.9 }}
                  >
                    <span
                      className="grid w-full flex-1 place-items-center rounded-[50%_50%_48%_48%] border-[0.28em] border-[#fff7ea] px-[0.6em]"
                      style={{ background: TINT[i] }}
                    />
                    <svg viewBox="0 0 20 28" className="h-[16%]" aria-hidden="true">
                      <path d="M10 0 5 7h10zM10 7v21" fill={TINT[i]} stroke={TINT[i]} strokeWidth="1.5" />
                    </svg>
                    <span className="t-answer mt-[0.15em] grid min-h-[1.6em] w-[92%] place-items-center rounded-[0.6em] bg-[#fff7ea] px-[0.4em] text-center font-bold wrap-anywhere shadow-[0_0.15em_0_rgb(74_42_26/.16)]">
                      {o}
                    </span>
                  </MotionPress>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
        {popped.length > 0 && (
          <p
            role="status"
            className={cn(
              't-answer absolute bottom-[1em] left-1/2 max-w-[90%] -translate-x-1/2 px-[1em] py-[0.6em] text-center',
              solved ? 'bg-correct text-white' : 'border-2 border-error bg-surface text-error',
            )}
          >
            {solved ? `Tepat: ${q.answer}` : `${popped.at(-1)} belum tepat. Coba balon lain.`}
          </p>
        )}
      </div>
    </div>
  )
}
