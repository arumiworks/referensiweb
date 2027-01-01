import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { AnswerPad } from '../answer-pad.tsx'
import { useMaker, useMissed } from '../hooks.ts'
import { TEAMS, TeamName } from '../teams.tsx'
import type { PlayProps } from '../types.ts'

const LAYERS = 6
const ASKED = 12
export default function Boss({ ifp, teams, setStatus, finish }: PlayProps) {
  const next = useMaker(ifp)
  const missed = useMissed()
  const [qs, setQs] = useState(() => Array.from({ length: teams }, next))
  const [layers, setLayers] = useState(LAYERS * teams)
  const [lanterns, setLanterns] = useState(5)
  const asked = useRef(Array<number>(teams).fill(0))
  const over = useRef(false)
  const left = layers
  useEffect(() => setStatus(`${left} lapis tersisa`), [left, setStatus])
  const end = (r: Parameters<typeof finish>[0]) => {
    if (over.current) return
    over.current = true
    setTimeout(() => finish(r), 900)
  }
  const done = (t: number, right: boolean) => {
    if (over.current) return
    asked.current[t]!++
    setQs((x) => x.map((q, i) => (i === t ? next() : q)))
    if (right) {
      const n = layers - 1
      setLayers(n)
      if (n <= 0)
        return end({
          winners: Array.from({ length: teams }, (_, i) => i),
          summary: 'Raksasa Lupa mengecil dan melambai. Semua tim menang.',
          review: missed.list(),
        })
    } else {
      missed.add(qs[t]!)
      const lit = lanterns - 1
      if (lit <= 0) {
        setLanterns(5)
        setLayers((n) => n + 2)
      } else setLanterns(lit)
    }
    if (asked.current.every((n) => n >= ASKED) && layers - (right ? 1 : 0) > 0) {
      const remain = right ? layers - 1 : lanterns <= 1 ? layers + 2 : layers
      end({ summary: `Tinggal ${remain} lapis. Bahas dulu, lalu coba lagi.`, review: missed.list() })
    }
  }
  const gone = LAYERS * teams - layers
  return (
    <div className="relative grid h-full" style={{ gridTemplateRows: `${teams === 2 ? '42%' : teams === 3 ? '32%' : '28%'} minmax(0, 1fr)` }}>
      <div className="scenery relative min-h-0 overflow-hidden">
        <div className="ground absolute inset-x-0 bottom-0 h-[18%]" />
        <div className="absolute inset-x-0 top-[6%] grid justify-items-center gap-[0.25em]">
          <p className="t-small font-display font-bold">Lentera kelas</p>
          <div className="flex justify-center gap-[0.8em]" aria-label={`${lanterns} lentera menyala`}>
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} className={cn('h-[2.4em] w-[1.6em] rounded-[0.6em]', i < lanterns ? 'bg-[#e0a100]' : 'bg-[#c4b49a]')} />
            ))}
          </div>
        </div>
        <svg viewBox="0 0 200 120" className="absolute inset-x-[28%] bottom-[8%] h-[78%]" role="img" aria-label="Raksasa Lupa">
          {Array.from({ length: Math.max(layers, 1) }, (_, i) => (
            <ellipse key={i} cx="100" cy={78 - i * 1.4} rx={48 - i * 0.6} ry={32 - i * 0.4} fill={i % 2 ? '#8b6cf0' : '#6d5bd0'} />
          ))}
          <circle cx="100" cy="42" r="28" fill="#7c6ae0" />
          <circle cx="90" cy="40" r="4" fill="#2b1d1a" />
          <circle cx="110" cy="40" r="4" fill="#2b1d1a" />
          <path d="M90 54q10 8 20 0" fill="none" stroke="#2b1d1a" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M78 22 70 8M122 22l8-14" stroke="#5b3fc4" strokeWidth="6" strokeLinecap="round" />
        </svg>
        <div className="absolute inset-x-[8%] bottom-[3%] grid justify-items-center gap-[0.2em]">
          <div className="flex justify-center gap-[0.25em]" aria-hidden="true">
            {Array.from({ length: LAYERS * teams }, (_, i) => (
              <span key={i} className={cn('h-[0.7em] w-[0.7em] rounded-[0.15em]', i < gone ? 'bg-[#fff7ea]' : 'bg-[#5b3fc4]')} />
            ))}
          </div>
          <p className="t-small font-display font-bold">Lapis kertas yang tersisa</p>
        </div>
      </div>
      <div className={cn('grid min-h-0', teams === 2 ? 'grid-cols-2' : teams === 3 ? 'grid-cols-3' : 'grid-cols-4')}>
        {qs.map((q, t) => (
          <section
            key={t}
            aria-label={TEAMS[t]!.name}
            className={cn('flex min-h-0 min-w-0 flex-col gap-[0.3em] px-[0.5em] py-[0.35em]', t > 0 && 'border-l border-border', teams === 4 && 'four')}
          >
            <TeamName team={t} score={asked.current[t]} />
            <div className="min-h-0 flex-1 overflow-hidden">
              <AnswerPad question={q} onDone={(r) => done(t, r)} compact columns={teams > 2 ? 1 : 2} side />
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
