import { useEffect, useState } from 'react'
import { hiddenOf } from '../../../shared/modes.ts'
import { shuffle } from '../../../shared/questions.ts'
import { AnswerPad } from '../answer-pad.tsx'
import { useAfter, useMaker, useMissed } from '../hooks.ts'
import { Press } from '../press.tsx'
import { TEAMS, TeamName } from '../teams.tsx'
import type { PlayProps } from '../types.ts'

const TILES = 12
export default function Reveal({ ifp, teams, setStatus, finish }: PlayProps) {
  const pic = hiddenOf(ifp)!
  const next = useMaker(ifp)
  const missed = useMissed()
  const after = useAfter()
  const [open, setOpen] = useState<boolean[]>(() => Array<boolean>(TILES).fill(false))
  const [score, setScore] = useState(() => Array<number>(teams).fill(0))
  const [turn, setTurn] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [q, setQ] = useState(next)
  const [guess, setGuess] = useState(false)
  const [usedGuess, setUsedGuess] = useState<boolean[]>(() => Array<boolean>(teams).fill(false))
  const [over, setOver] = useState(false)
  const closed = open.filter((x) => !x).length
  useEffect(() => setStatus(`${TILES - closed} ubin terbuka`), [closed, setStatus])
  const names = pic.term
    ? shuffle(
        [
          pic.name,
          ...shuffle(
            ifp.terms.map((t) => t.term).filter((t) => t !== pic.name),
            Math.random,
          ).slice(0, 3),
        ],
        Math.random,
      )
    : []
  const win = (who: number, add: number, summary: string) => {
    const s = score.map((x, t) => (t === who ? x + add : x))
    setScore(s)
    setOver(true)
    const top = Math.max(...s)
    after(() => finish({ winners: s.flatMap((x, t) => (x === top ? [t] : [])), summary, review: missed.list() }), 1200)
  }
  const answered = (ok: boolean) => {
    if (pick === null || over) return
    if (!ok) {
      missed.add(q)
      setPick(null)
      setTurn((turn + 1) % teams)
      setQ(next())
      return
    }
    const nextOpen = open.map((x, i) => (i === pick ? true : x))
    setOpen(nextOpen)
    setScore(score.map((x, t) => (t === turn ? x + 1 : x)))
    setPick(null)
    if (nextOpen.every(Boolean)) return win(turn, 0, 'Semua ubin terbuka.')
    setTurn((turn + 1) % teams)
    setQ(next())
  }
  const guessName = (name: string) => {
    setGuess(false)
    setUsedGuess(usedGuess.map((x, t) => (t === turn ? true : x)))
    if (name === pic.name) return win(turn, closed * 3, `Gambar ditebak: ${pic.name}.`)
    setTurn((turn + 1) % teams)
  }
  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-[0.6em] p-[0.8em]">
      <div className="grid gap-[0.4em]" style={{ gridTemplateColumns: `repeat(${teams}, minmax(0, 1fr))` }}>
        {score.map((s, t) => (
          <TeamName key={t} team={t} score={s} active={t === turn && !over} />
        ))}
      </div>
      <div className="grid min-h-0 gap-[0.8em] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="relative min-h-0 overflow-hidden rounded-[1.1em] border-[0.4em] border-[#fff7ea] bg-card">
          <img src={pic.url} alt={over ? pic.name : 'Gambar tersembunyi'} className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 grid grid-cols-4 grid-rows-3">
            {open.map(
              (shown, i) =>
                !shown && (
                  <Press
                    key={i}
                    disabled={pick !== null || over || guess}
                    aria-label={`Ubin ${i + 1}`}
                    onPress={() => setPick(i)}
                    className="border border-[#fff7ea]/70"
                    style={{ background: TEAMS[i % 4]!.color }}
                  />
                ),
            )}
          </div>
        </div>
        <div className="flex min-h-0 flex-col gap-[0.6em]">
          {guess ? (
            <div className="grid min-h-0 flex-1 content-center gap-[0.5em]" role="group" aria-label="Tebak gambar">
              {names.map((n) => (
                <Press key={n} onPress={() => guessName(n)} className="btn btn-quiet t-answer min-h-[3em] px-[0.8em]">
                  {n}
                </Press>
              ))}
            </div>
          ) : pick === null ? (
            <div className="grid flex-1 place-content-center gap-[0.8em] text-center">
              <p className="t-question text-[1.4em]!">{over ? pic.name : `${TEAMS[turn]!.name} memilih ubin.`}</p>
              {pic.term && !usedGuess[turn] && !over && (
                <Press onPress={() => setGuess(true)} className="btn btn-main mx-auto min-h-[3em] px-[1.2em]">
                  Tebak gambar
                </Press>
              )}
            </div>
          ) : (
            <div className="min-h-0 flex-1">
              <AnswerPad question={q} onDone={answered} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
