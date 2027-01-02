import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { AnswerPad } from '../answer-pad.tsx'
import { useAfter, useMaker, useMissed } from '../hooks.ts'
import { MotionPress } from '../press.tsx'
import { TEAMS, TeamName, TeamShape } from '../teams.tsx'
import type { PlayProps } from '../types.ts'

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]
export default function GridGame({ ifp, setStatus, finish }: PlayProps) {
  const next = useMaker(ifp)
  const missed = useMissed()
  const after = useAfter()
  const [cells, setCells] = useState<(number | null)[]>(Array(9).fill(null))
  const [turn, setTurn] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [q, setQ] = useState(next)
  const [line, setLine] = useState<number[]>([])
  useEffect(() => setStatus(`Giliran ${TEAMS[turn]!.name}`), [turn, setStatus])
  const answered = (ok: boolean) => {
    if (!ok) missed.add(q)
    const c = cells.map((x, i) => (i === pick && ok ? turn : x))
    setCells(c)
    setPick(null)
    const win = LINES.find((l) => l.every((i) => c[i] === turn))
    if (win) {
      setLine(win)
      after(() => finish({ winners: [turn], summary: 'Tiga petak sebaris.', review: missed.list() }), 1300)
      return
    }
    if (c.every((x) => x !== null)) {
      const a = c.filter((x) => x === 0).length
      after(() => finish({ winners: a > 4 ? [0] : [1], summary: `Petak terbanyak, ${Math.max(a, 9 - a)} dari 9.`, review: missed.list() }), 900)
      return
    }
    setTurn(1 - turn)
    setQ(next())
  }
  return (
    <div className="grid h-full min-h-0 grid-rows-[minmax(0,1fr)_minmax(0,1.1fr)] gap-[1.2em] p-[1.2em] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:grid-rows-1">
      <div className="grid min-h-0 grid-cols-3 grid-rows-3 gap-[0.6em]" role="group" aria-label="Papan tiga kali tiga">
        {cells.map((c, i) => (
          <MotionPress
            key={i}
            whileTap={{ scale: 0.96 }}
            disabled={c !== null || line.length > 0}
            aria-label={`Petak ${i + 1}${c === null ? '' : `, milik ${TEAMS[c]!.name}`}`}
            aria-pressed={pick === i}
            onPress={() => setPick(i)}
            className={cn(
              'grid min-h-0 place-items-center rounded-[1em] border-[0.16em] bg-card text-[2em] shadow-[0_0.18em_0_var(--color-border)]',
              pick === i ? 'border-primary bg-accent' : 'border-[#fff7ea]',
              line.includes(i) && 'border-primary bg-primary',
            )}
          >
            {c === null ? (
              <span className="text-muted-foreground">{i + 1}</span>
            ) : (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                <TeamShape team={c} className="size-[2.2em]" {...(line.includes(i) ? { color: '#fff' } : {})} />
              </motion.span>
            )}
          </MotionPress>
        ))}
      </div>
      <div className="flex min-h-0 flex-col gap-[0.8em]">
        <div className="flex flex-wrap gap-[0.4em]">
          {[0, 1].map((t) => (
            <TeamName key={t} team={t} score={cells.filter((c) => c === t).length} active={t === turn} />
          ))}
        </div>
        <div className="min-h-0 flex-1">
          {pick === null ? (
            <p className="t-question grid h-full place-items-center text-center text-muted-foreground">{TEAMS[turn]!.name}, pilih satu petak</p>
          ) : (
            <AnswerPad question={q} onDone={answered} />
          )}
        </div>
      </div>
    </div>
  )
}
