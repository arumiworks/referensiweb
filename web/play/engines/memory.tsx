import { useEffect, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { MotionPress } from '../press.tsx'
import { TEAMS, TeamName, TeamShape } from '../teams.tsx'
import type { PlayProps } from '../types.ts'

export default function Memory({ ifp, teams, setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [deck] = useState(() => {
    const t = shuffle(ifp.terms, Math.random).slice(0, 6)
    return shuffle(
      t.flatMap((x, i) => [
        { pair: i, text: x.term, big: true },
        { pair: i, text: x.meaning, big: false },
      ]),
      Math.random,
    )
  })
  const [open, setOpen] = useState<number[]>([])
  const [owner, setOwner] = useState<Record<number, number>>({})
  const [turn, setTurn] = useState(0)
  const [moves, setMoves] = useState(0)
  const found = Object.keys(owner).length
  useEffect(() => setStatus(teams > 1 ? `Giliran ${TEAMS[turn]!.name}` : `${found} dari 6 pasangan`), [turn, found, teams, setStatus])
  const tap = (i: number) => {
    if (open.length === 2 || open.includes(i)) return
    const o = [...open, i]
    setOpen(o)
    if (o.length < 2) return
    setMoves(moves + 1)
    const [a, b] = o.map((x) => deck[x]!.pair)
    if (a === b)
      after(() => {
        const w = { ...owner, [a!]: turn }
        setOwner(w)
        setOpen([])
        if (Object.keys(w).length === 6) {
          const s = Array.from({ length: teams }, (_, t) => Object.values(w).filter((x) => x === t).length)
          const top = Math.max(...s)
          after(
            () =>
              finish({
                ...(teams > 1 ? { winners: s.flatMap((x, t) => (x === top ? [t] : [])) } : {}),
                summary: teams > 1 ? `Pasangan terbanyak ${top}.` : `Semua pasangan ditemukan dalam ${moves + 1} giliran.`,
              }),
            700,
          )
        }
      }, 900)
    else
      after(() => {
        setOpen([])
        setTurn((turn + 1) % teams)
      }, 2400)
  }
  return (
    <div className="flex h-full min-h-0 flex-col gap-[0.8em] p-[1.2em]">
      {teams > 1 && (
        <div className="flex flex-wrap justify-center gap-[0.4em]">
          {Array.from({ length: teams }, (_, t) => (
            <TeamName key={t} team={t} score={Object.values(owner).filter((x) => x === t).length} active={t === turn} />
          ))}
        </div>
      )}
      <div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-3 gap-[0.6em] lg:grid-cols-4" role="group" aria-label="Kartu ingatan">
        {deck.map((c, i) => {
          const done = owner[c.pair],
            up = open.includes(i) || done !== undefined
          return (
            <MotionPress
              key={i}
              onPress={() => tap(i)}
              disabled={up}
              aria-label={up ? c.text : `Kartu ${i + 1} tertutup`}
              animate={{ rotateY: up ? 0 : 180 }}
              transition={{ duration: 0.32 }}
              className={cn(
                'relative grid min-h-0 place-items-center overflow-hidden rounded-[1em] border-[0.18em] p-[0.6em] text-center shadow-[0_0.2em_0_var(--color-border)]',
                up ? 'border-[#fff7ea] bg-card' : 'border-[#0b5f5c] bg-[#007d79]',
                done !== undefined && 'opacity-80',
              )}
            >
              {up ? (
                <span className={cn('wrap-anywhere', c.big ? 't-answer text-[1.5em]' : 'text-[1.1em] leading-snug')}>{c.text}</span>
              ) : (
                <span className="size-[2.4em] bg-[#fff7ea]" style={{ transform: 'scaleX(-1) rotate(45deg)' }} aria-hidden="true" />
              )}
              {done !== undefined && teams > 1 && <TeamShape team={done} className="absolute top-[0.4em] right-[0.4em] size-[1.1em]" />}
            </MotionPress>
          )
        })}
      </div>
    </div>
  )
}
