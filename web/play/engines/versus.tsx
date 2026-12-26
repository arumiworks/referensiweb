import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { AnswerPad } from '../answer-pad.tsx'
import { useMaker, useMissed } from '../hooks.ts'
import { TEAMS, TeamName } from '../teams.tsx'
import type { PlayProps } from '../types.ts'

/**
 * Base for games where every team answers at the same time on its own part of the board.
 * `step` turns an answer into a new position, `scene` draws the race above the pads.
 */
export function Versus({ ifp, teams, setStatus, finish, goal, step, scene, summary, winner }: PlayProps & {
  goal: number
  step: (pos: number[], team: number, right: boolean) => number[]
  scene: (pos: number[], last: { team: number; right: boolean; id: number } | null) => ReactNode
  winner: (pos: number[]) => number | null
  summary: (pos: number[], team: number) => string
}) {
  const next = useMaker(ifp)
  const missed = useMissed()
  const [qs, setQs] = useState(() => Array.from({ length: teams }, next))
  const pos = useRef(Array<number>(teams).fill(0))
  const [shown, setShown] = useState(pos.current)
  const [last, setLast] = useState<{ team: number; right: boolean; id: number } | null>(null)
  const over = useRef(false)
  useEffect(() => setStatus(`Target ${goal} langkah`), [goal, setStatus])
  const done = (t: number, right: boolean) => {
    if (over.current) return
    if (!right) missed.add(qs[t]!)
    pos.current = step(pos.current, t, right)
    setShown(pos.current)
    setLast({ team: t, right, id: Date.now() })
    const w = winner(pos.current)
    if (w !== null) { over.current = true; setTimeout(() => finish({ winners: [w], summary: summary(pos.current, w), review: missed.list() }), 1100); return }
    setQs((x) => x.map((q, i) => (i === t ? next() : q)))
  }
  return (
    <div className="grid h-full grid-rows-[minmax(0,0.8fr)_minmax(0,1fr)] max-sm:grid-rows-[minmax(0,0.4fr)_minmax(0,1fr)]">
      <div className="relative min-h-0 scenery overflow-hidden border-b border-line bg-surface">{scene(shown, last)}</div>
      <div className={cn('grid min-h-0', teams === 2 ? 'grid-cols-2' : teams === 3 ? 'grid-cols-3' : 'grid-cols-4')}>
        {qs.map((q, t) => (
          <section key={t} aria-label={TEAMS[t]!.name} className={cn('flex min-h-0 min-w-0 flex-col gap-[0.6em] border-t-[0.35em] p-[0.8em]', TEAMS[t]!.border, t > 0 && 'border-l border-l-line', teams > 2 && 'text-[0.78em]')}>
            <div className="t-small"><TeamName team={t} score={shown[t]!} /></div>
            <div className="min-h-0 flex-1"><AnswerPad question={q} onDone={(r) => done(t, r)} compact columns={teams > 2 ? 1 : 2} /></div>
          </section>
        ))}
      </div>
    </div>
  )
}
