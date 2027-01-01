import { useEffect, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { Press } from '../press.tsx'
import { TEAMS, TeamName } from '../teams.tsx'
import type { PlayProps } from '../types.ts'

const MAX = 30
/** Free numbers that fit. The first pick of a round is an even number. */
export function moves(last: number | null, used: readonly number[], max = MAX) {
  const free = Array.from({ length: max }, (_, i) => i + 1).filter((n) => !used.includes(n))
  if (last === null) return free.filter((n) => n % 2 === 0)
  return free.filter((n) => last % n === 0 || n % last === 0)
}
export function why(last: number, pick: number) {
  return pick % last === 0 ? `${pick} adalah kelipatan dari ${last}.` : `${pick} adalah faktor dari ${last}.`
}
export default function Chain({ setStatus, finish }: PlayProps) {
  const [round, setRound] = useState(0)
  const [wins, setWins] = useState([0, 0])
  const [used, setUsed] = useState<number[]>([])
  const [last, setLast] = useState<number | null>(null)
  const [turn, setTurn] = useState(0)
  const [show, setShow] = useState(false)
  const [note, setNote] = useState('Tim Lingkaran memilih bilangan genap.')
  const fit = moves(last, used)
  useEffect(() => setStatus(`Babak ${round + 1} dari 3`), [round, setStatus])
  const pick = (n: number) => {
    if (!fit.includes(n)) return
    const nextUsed = [...used, n]
    setUsed(nextUsed)
    setLast(n)
    setNote(last === null ? `${n} genap.` : why(last, n))
    const nextTurn = 1 - turn
    if (!moves(n, nextUsed).length) {
      const w = wins.map((x, t) => (t === turn ? x + 1 : x))
      setWins(w)
      if (round + 1 === 3 || w.some((x) => x === 2))
        return finish({
          winners: [w[0]! === w[1]! ? 0 : w[0]! > w[1]! ? 0 : 1],
          summary: `${TEAMS[w[0]! >= w[1]! ? 0 : 1]!.name} unggul ${Math.max(...w)} babak.`,
        })
      setRound(round + 1)
      setUsed([])
      setLast(null)
      setTurn(0)
      setNote('Tim Lingkaran memilih bilangan genap.')
      return
    }
    setTurn(nextTurn)
  }
  const chain = used.slice(-5)
  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_auto_minmax(0,1fr)_auto] gap-[0.6em] p-[0.9em]">
      <div className="grid grid-cols-2 gap-[0.4em]">
        {wins.map((s, t) => (
          <TeamName key={t} team={t} score={s} active={t === turn} />
        ))}
      </div>
      <div className="flex min-h-[2.4em] items-center justify-center gap-[0.4em]" aria-label="Lima pilihan terakhir">
        {chain.map((n, i) => (
          <span
            key={`${n}-${i}`}
            className="grid size-[2.4em] place-items-center rounded-full border-[0.18em] border-[#c49a62] bg-[#fff7ea] font-display font-bold"
          >
            {n}
          </span>
        ))}
      </div>
      <div className="grid min-h-0 grid-cols-6 content-center gap-[0.4em] sm:grid-cols-10" role="group" aria-label="Bilangan 1 sampai 30">
        {Array.from({ length: MAX }, (_, i) => i + 1).map((n) => {
          const taken = used.includes(n),
            ok = fit.includes(n)
          return (
            <Press
              key={n}
              disabled={taken || !ok}
              onPress={() => pick(n)}
              className={cn(
                'btn grid min-h-[2.8em] place-items-center font-display text-[1.2em] font-bold',
                taken || !ok ? 'btn-dim' : show && ok ? 'btn-main' : 'btn-quiet',
              )}
            >
              {n}
            </Press>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-[0.6em]">
        <p role="status" className="text-[1.15em]">
          {note}
        </p>
        <Press aria-pressed={show} onPress={() => setShow(!show)} className="btn btn-quiet min-h-[2.8em] px-[1em]">
          Tampilkan pilihan
        </Press>
      </div>
    </div>
  )
}
