import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { MotionPress } from '../press.tsx'
import type { PlayProps } from '../types.ts'

export default function Order({ ifp, setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [seqs] = useState(() => shuffle(ifp.sequences, Math.random).slice(0, 3))
  const [n, setN] = useState(0)
  const s = seqs[n]!
  const mixed = useMemo(
    () =>
      shuffle(
        s.steps.map((_, i) => i),
        Math.random,
      ),
    [s],
  )
  const [done, setDone] = useState(0)
  const [bad, setBad] = useState<number | null>(null)
  const slips = useRef(0)
  useEffect(() => setStatus(`Urutan ${n + 1} dari ${seqs.length}`), [n, seqs, setStatus])
  const tap = (i: number) => {
    if (i < done) return // still fading out
    if (i !== done) {
      slips.current++
      setBad(i)
      return after(() => setBad(null), 700)
    }
    setDone(done + 1)
    if (done + 1 < s.steps.length) return
    after(() => {
      if (n + 1 === seqs.length)
        finish({ summary: slips.current ? `Semua urutan selesai dengan ${slips.current} kali perbaikan.` : 'Semua urutan tepat tanpa perbaikan.' })
      else {
        setDone(0)
        setN(n + 1)
      }
    }, 1800)
  }
  return (
    <div className="flex h-full min-h-0 flex-col gap-[1em] p-[1.2em]">
      <h2 className="t-question text-center">{s.title}</h2>
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-[1.2em]">
        <div className="flex min-h-0 flex-col justify-center gap-[0.5em] overflow-y-auto" role="group" aria-label="Kartu acak">
          <AnimatePresence>
            {mixed
              .filter((i) => i >= done)
              .map((i) => (
                <MotionPress
                  layout
                  key={`${n}-${i}`}
                  exit={{ opacity: 0, x: 40 }}
                  onPress={() => tap(i)}
                  animate={bad === i ? { x: [0, -10, 10, 0] } : { x: 0 }}
                  className={cn('btn min-h-[3em] shrink-0 px-[0.9em] py-[0.4em] text-left text-[1.2em] leading-snug', bad === i ? 'btn-wrong' : 'btn-quiet')}
                >
                  {s.steps[i]}
                </MotionPress>
              ))}
          </AnimatePresence>
        </div>
        <div className="relative flex min-h-0 flex-col justify-center overflow-y-auto pt-[1.2em]">
          <span className="absolute inset-x-[8%] top-[0.4em] h-[0.28em] rounded-full bg-[#c49a62]" aria-hidden="true" />
          <ol className="flex min-h-0 flex-col justify-center gap-[0.7em]">
            {s.steps.map((t, i) => (
              <li
                key={i}
                className={cn(
                  'relative flex min-h-[3em] items-center gap-[0.8em] rounded-[0.8em] px-[0.8em] py-[0.4em] pt-[1.1em] text-[1.2em] leading-snug shadow-[0_0.16em_0_var(--color-border)]',
                  i < done ? 'bg-correct text-white' : 'border-[0.12em] border-dashed border-input bg-card',
                )}
              >
                <span className="absolute top-0 left-1/2 h-[0.9em] w-[0.45em] -translate-x-1/2 rounded-[0.15em] bg-[#e7c48a]" aria-hidden="true" />
                <b className="tnum font-semibold">{i + 1}</b>
                {i < done ? (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {t}
                  </motion.span>
                ) : i === done ? (
                  <span className="text-muted-foreground">Kartu berikutnya di sini</span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {bad !== null ? 'Belum tepat, cari langkah sebelumnya.' : ''}
      </p>
    </div>
  )
}
