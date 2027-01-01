import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { useMotion } from '../../lib/motion.tsx'
import { AnswerPad } from '../answer-pad.tsx'
import { useMaker, useMissed } from '../hooks.ts'
import { Press } from '../press.tsx'
import { TEAMS, TeamName, TeamShape } from '../teams.tsx'
import type { PlayProps } from '../types.ts'

const NEED = 3
/** Which locks each team may open. With three teams the class shares the fourth. */
export function locksOf(teams: number) {
  if (teams === 2)
    return [
      [0, 1],
      [2, 3],
    ]
  if (teams === 3) return [[0], [1], [2], [3]]
  return [[0], [1], [2], [3]]
}
export default function Escape({ ifp, teams, setStatus, finish }: PlayProps) {
  const next = useMaker(ifp)
  const missed = useMissed()
  const { still } = useMotion()
  const [qs, setQs] = useState(() => Array.from({ length: teams }, next))
  const [hits, setHits] = useState(() => Array<number>(4).fill(0))
  const [digits] = useState(() => Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 9)))
  const [order] = useState(() => shuffle([0, 1, 2, 3], Math.random))
  const [code, setCode] = useState('')
  const [shake, setShake] = useState(0)
  const [first, setFirst] = useState(0)
  const [tried, setTried] = useState(() => Array<boolean>(teams).fill(false))
  const open = hits.map((n) => n >= NEED)
  const allOpen = open.every(Boolean)
  useEffect(() => setStatus(allOpen ? 'Susun kodenya' : `${open.filter(Boolean).length} gembok terbuka`), [allOpen, open, setStatus])
  const done = (t: number, right: boolean) => {
    if (allOpen) return
    const mine = locksOf(teams)[t]!.find((l) => !open[l]) ?? (teams === 3 && !open[3] ? 3 : undefined)
    if (mine === undefined) {
      setQs((x) => x.map((q, i) => (i === t ? next() : q)))
      return
    }
    if (right) {
      if (!tried[t]) setFirst(first + 1)
      setHits(hits.map((n, i) => (i === mine ? n + 1 : n)))
    } else missed.add(qs[t]!)
    setTried(tried.map((x, i) => (i === t ? true : x)))
    setQs((x) => x.map((q, i) => (i === t ? next() : q)))
  }
  const tap = (d: string) => {
    if (code.length >= 4) return
    const nextCode = code + d
    setCode(nextCode)
    if (nextCode.length < 4) return
    const want = order.map((i) => String(digits[i])).join('')
    if (nextCode === want)
      finish({ winners: Array.from({ length: teams }, (_, i) => i), summary: `${first} soal tepat pada percobaan pertama.`, review: missed.list() })
    else {
      setShake(shake + 1)
      setCode('')
    }
  }
  return (
    <div className="relative grid h-full" style={{ gridTemplateRows: `${teams === 2 ? '42%' : '32%'} minmax(0, 1fr)` }}>
      <div className="scenery relative grid min-h-0 place-items-center overflow-hidden">
        <div
          className={cn(
            'relative grid h-[86%] w-[42%] place-items-center rounded-t-[1.4em] border-[0.4em] border-[#8a5a2b] bg-[#c9844a]',
            allOpen && 'bg-[#ffe0a0]',
          )}
        >
          <div className="grid grid-cols-2 gap-[0.8em]">
            {digits.map((d, i) => (
              <div key={i} className="grid justify-items-center gap-[0.2em]">
                <TeamShape team={i} className="size-[2.2em]" />
                <span className="font-display text-[1.6em] font-bold">{open[i] ? d : '•'}</span>
              </div>
            ))}
          </div>
          {allOpen && (
            <p className="absolute bottom-[8%] flex gap-[0.4em]">
              {order.map((i) => (
                <TeamShape key={i} team={i} className="size-[1.6em]" />
              ))}
            </p>
          )}
        </div>
      </div>
      {allOpen ? (
        <motion.div key={shake} animate={still ? {} : { x: [0, -10, 10, 0] }} className="grid content-center justify-items-center gap-[0.6em] p-[0.8em]">
          <p className="t-question text-[1.4em]!">{code.padEnd(4, '·')}</p>
          <div className="grid grid-cols-3 gap-[0.4em]">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <Press key={d} onPress={() => tap(d)} className="btn btn-quiet grid size-[3.2em] place-items-center font-display text-[1.4em] font-bold">
                {d}
              </Press>
            ))}
          </div>
        </motion.div>
      ) : (
        <div className={cn('grid min-h-0', teams === 2 ? 'grid-cols-2' : teams === 3 ? 'grid-cols-3' : 'grid-cols-4')}>
          {qs.map((q, t) => (
            <section
              key={t}
              aria-label={TEAMS[t]!.name}
              className={cn('flex min-h-0 min-w-0 flex-col gap-[0.3em] px-[0.5em] py-[0.35em]', t > 0 && 'border-l border-border', teams === 4 && 'four')}
            >
              <TeamName team={t} score={locksOf(teams)[t]!.filter((l) => open[l]).length} />
              <div className="min-h-0 flex-1 overflow-hidden">
                <AnswerPad question={q} onDone={(r) => done(t, r)} compact columns={teams > 2 ? 1 : 2} side />
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
