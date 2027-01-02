import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { AnswerPad } from '../answer-pad.tsx'
import { useAfter, useMaker, useMissed } from '../hooks.ts'
import { MotionPress } from '../press.tsx'
import { TEAMS, TeamName, TeamShape } from '../teams.tsx'
import type { PlayProps } from '../types.ts'

type Prize = { points: number; label: string; double?: boolean }
const PRIZES: Prize[] = [
  { points: 10, label: '10 poin' },
  { points: 10, label: '10 poin' },
  { points: 15, label: '15 poin' },
  { points: 15, label: '15 poin' },
  { points: 20, label: '20 poin' },
  { points: 20, label: '20 poin' },
  { points: 25, label: '25 poin' },
  { points: 30, label: '30 poin' },
  { points: 5, label: '5 poin' },
  { points: 5, label: '5 poin' },
  { points: 0, label: 'Poin tim digandakan', double: true },
  { points: 0, label: 'Kotak kosong' },
]
export default function Boxes({ ifp, teams, setStatus, finish }: PlayProps) {
  const next = useMaker(ifp)
  const missed = useMissed()
  const after = useAfter()
  const [prizes] = useState(() => shuffle(PRIZES, Math.random))
  const [owner, setOwner] = useState<(number | 'none' | null)[]>(() => PRIZES.map(() => null))
  const [score, setScore] = useState(() => Array<number>(teams).fill(0))
  const [turn, setTurn] = useState(0)
  const [open, setOpen] = useState<number | null>(null)
  const [q, setQ] = useState(next)
  const [won, setWon] = useState<string | null>(null)
  useEffect(() => setStatus(`${owner.filter((o) => o === null).length} kotak tersisa`), [owner, setStatus])
  const answered = (ok: boolean) => {
    const p = prizes[open!]!
    const s = score.map((x, t) => (t === turn && ok ? (p.double ? x * 2 : x + p.points) : x))
    const o = owner.map((x, i) => (i === open ? (ok ? turn : ('none' as const)) : x))
    if (!ok) missed.add(q)
    setWon(ok ? p.label : 'Kotak hangus')
    setScore(s)
    setOwner(o)
    after(() => {
      setOpen(null)
      setWon(null)
      if (o.every((x) => x !== null)) {
        const top = Math.max(...s)
        return finish({ winners: s.flatMap((x, t) => (x === top ? [t] : [])), summary: `Skor tertinggi ${top} poin.`, review: missed.list() })
      }
      setTurn((turn + 1) % teams)
      setQ(next())
    }, 1700)
  }
  return (
    <div className="flex h-full min-h-0 flex-col gap-[1em] p-[1.2em]">
      <div className="flex flex-wrap justify-center gap-[0.4em]">
        {score.map((s, t) => (
          <TeamName key={t} team={t} score={s} active={t === turn} />
        ))}
      </div>
      {open === null ? (
        <div className="grid min-h-0 flex-1 grid-cols-3 gap-[0.8em] sm:grid-cols-4" role="group" aria-label="Kotak">
          {owner.map((o, i) => (
            <MotionPress
              key={i}
              whileTap={{ scale: 0.96 }}
              disabled={o !== null}
              onPress={() => setOpen(i)}
              aria-label={o === null ? `Kotak ${i + 1}` : `Kotak ${i + 1} terbuka`}
              className={cn(
                'relative grid min-h-0 place-items-center overflow-hidden rounded-[1em] border-[0.18em] shadow-[0_0.2em_0_#c49a62]',
                o === null ? 'border-[#c49a62] bg-[#e7c48a]' : 'border-border bg-transparent shadow-none',
              )}
            >
              {o === null ? (
                <>
                  <span className="absolute inset-x-0 top-[28%] h-[0.55em] bg-[#c62f3b]" />
                  <span className="absolute inset-y-0 left-1/2 w-[0.55em] -translate-x-1/2 bg-[#c62f3b]" />
                  <span className="relative grid size-[2em] place-items-center rounded-full bg-[#fff7ea] text-[1.8em] font-semibold">{i + 1}</span>
                </>
              ) : o === 'none' ? (
                <span className="text-muted-foreground">Hangus</span>
              ) : (
                <span className="grid justify-items-center gap-[0.3em]">
                  <TeamShape team={o} className="size-[2.4em]" />
                  {prizes[i]!.label}
                </span>
              )}
            </MotionPress>
          ))}
        </div>
      ) : won ? (
        <motion.p
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          role="status"
          className="grid flex-1 place-items-center text-center text-[3em]"
        >
          {won}
        </motion.p>
      ) : (
        <div className="min-h-0 flex-1 lg:px-[6em]">
          <AnswerPad question={q} onDone={answered} />
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        Giliran {TEAMS[turn]!.name}
      </p>
    </div>
  )
}
