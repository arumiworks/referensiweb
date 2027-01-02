import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { Question } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { AnswerPad } from '../answer-pad.tsx'
import { Confetti } from '../confetti.tsx'
import { useMaker, useMissed } from '../hooks.ts'
import { TEAMS, TeamName } from '../teams.tsx'
import type { PlayProps } from '../types.ts'

/**
 * Base for games where every team answers at the same time on its own part of the board.
 * `step` turns an answer into a new position, `scene` draws the race above the pads.
 */
export function Versus({
  ifp,
  teams,
  setStatus,
  finish,
  goal,
  step,
  scene,
  summary,
  winner,
}: PlayProps & {
  goal: number
  step: (pos: number[], team: number, right: boolean) => number[]
  scene: (pos: number[], last: { team: number; right: boolean; id: number } | null) => ReactNode
  winner: (pos: number[]) => number | null
  summary: (pos: number[], team: number) => string
}) {
  const next = useMaker(ifp)
  const missed = useMissed()
  const dealt = useRef<Question[] | null>(null)
  const [qs, setQs] = useState(() => (dealt.current ??= Array.from({ length: teams }, next)))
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
    if (w !== null) {
      over.current = true
      setTimeout(() => finish({ winners: [w], summary: summary(pos.current, w), review: missed.list() }), 1100)
      return
    }
    // Draw the next question outside the updater. Strict Mode runs an updater twice, and that would skip a question.
    const asked = next()
    setQs((x) => x.map((q, i) => (i === t ? asked : q)))
  }
  const sceneShare = teams === 2 ? '42%' : teams === 3 ? '32%' : '28%'
  return (
    <div className="relative grid h-full" style={{ gridTemplateRows: `${sceneShare} minmax(0, 1fr)` }}>
      <Confetti show={Boolean(last?.right)} />
      <div className="relative min-h-0 scenery overflow-hidden">{scene(shown, last)}</div>
      <div className={cn('grid min-h-0', teams === 2 ? 'grid-cols-2' : teams === 3 ? 'grid-cols-3' : 'grid-cols-4')}>
        {qs.map((q, t) => (
          <section
            key={t}
            aria-label={TEAMS[t]!.name}
            className={cn('flex min-h-0 min-w-0 flex-col gap-[0.3em] px-[0.5em] py-[0.35em]', t > 0 && 'border-l border-border', teams === 4 && 'four')}
          >
            <TeamName team={t} score={shown[t]!} />
            <div className="min-h-0 flex-1 overflow-hidden">
              <AnswerPad question={q} onDone={(r) => done(t, r)} compact columns={teams > 2 ? 1 : 2} side />
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
