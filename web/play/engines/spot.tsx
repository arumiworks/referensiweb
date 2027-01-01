import { useEffect, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { Press } from '../press.tsx'
import { TEAMS, TeamName } from '../teams.tsx'
import type { PlayProps } from '../types.ts'

type Term = { term: string; meaning: string }
const holds = (a: string, b: string) => a === b || a.includes(b) || b.includes(a)
/** Four cards, exactly one with the meaning of a term that is not among them. */
export function spotRound(terms: Term[], r: () => number = Math.random) {
  const pool = terms.filter((t, i) => terms.every((o, k) => k === i || !holds(t.meaning, o.meaning)))
  for (let n = 0; n < 40; n++) {
    const four = shuffle(pool, r).slice(0, 4)
    if (four.length < 4) break
    const outsider = shuffle(
      pool.filter((t) => !four.includes(t)),
      r,
    )[0]
    if (!outsider || four.some((t) => holds(t.meaning, outsider.meaning))) continue
    const wrong = Math.floor(r() * 4)
    const cards = four.map((t, i) => ({ term: t.term, meaning: i === wrong ? outsider.meaning : t.meaning, ok: i !== wrong }))
    if (cards.filter((c) => !c.ok).length !== 1) continue
    const choices = shuffle(
      [
        four[wrong]!.meaning,
        ...shuffle(
          four.filter((_, i) => i !== wrong).map((t) => t.meaning),
          r,
        ).slice(0, 2),
      ],
      r,
    )
    return { cards, wrong, answer: four[wrong]!.meaning, choices }
  }
  throw new Error('no spot round')
}
const ROUNDS = 10
export default function Spot({ ifp, teams, setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [round, setRound] = useState(() => spotRound(ifp.terms))
  const [n, setN] = useState(0)
  const [turn, setTurn] = useState(0)
  const [score, setScore] = useState(() => Array<number>(teams).fill(0))
  const [picked, setPicked] = useState<number | null>(null)
  const [show, setShow] = useState(false)
  useEffect(() => setStatus(`Babak ${n + 1} dari ${ROUNDS}`), [n, setStatus])
  const nextRound = (s: number[]) => {
    if (n + 1 === ROUNDS) {
      const top = Math.max(...s)
      return finish({ winners: s.flatMap((x, t) => (x === top ? [t] : [])), summary: `Skor tertinggi ${top} poin.` })
    }
    setN(n + 1)
    setRound(spotRound(ifp.terms))
    setPicked(null)
    setShow(false)
    setTurn((turn + 1) % teams)
  }
  const chooseCard = (i: number) => {
    if (picked !== null || show) return
    if (i !== round.wrong) {
      setTurn((turn + 1) % teams)
      return
    }
    setPicked(i)
    setScore(score.map((x, t) => (t === turn ? x + 1 : x)))
  }
  const chooseMeaning = (m: string) => {
    if (picked === null || show) return
    const s = m === round.answer ? score.map((x, t) => (t === turn ? x + 1 : x)) : score
    setScore(s)
    setShow(true)
    after(() => nextRound(s), 2000)
  }
  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)_auto] gap-[0.7em] p-[0.9em]">
      <div className="grid gap-[0.4em]" style={{ gridTemplateColumns: `repeat(${teams}, minmax(0, 1fr))` }}>
        {score.map((s, t) => (
          <TeamName key={t} team={t} score={s} active={t === turn} />
        ))}
      </div>
      <div className="grid min-h-0 grid-cols-2 grid-rows-2 gap-[0.7em]" role="group" aria-label="Empat kartu">
        {round.cards.map((c, i) => (
          <Press
            key={`${n}-${c.term}`}
            disabled={picked !== null}
            onPress={() => chooseCard(i)}
            className={cn(
              'btn flex min-h-0 flex-col items-start justify-center gap-[0.3em] px-[1em] text-left',
              show && i === round.wrong ? 'btn-right' : picked === i ? 'btn-main' : 'btn-quiet',
            )}
          >
            <b className="font-display text-[1.3em]">{c.term}</b>
            <span className="text-[1.05em] leading-snug">{c.meaning}</span>
          </Press>
        ))}
      </div>
      {picked !== null && !show && (
        <div className="grid grid-cols-3 gap-[0.5em]" role="group" aria-label="Arti yang betul">
          {round.choices.map((m) => (
            <Press key={m} onPress={() => chooseMeaning(m)} className="btn btn-quiet min-h-[3em] px-[0.6em] text-left">
              {m}
            </Press>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {TEAMS[turn]!.name}
      </p>
    </div>
  )
}
