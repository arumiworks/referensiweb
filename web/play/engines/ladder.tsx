import { useEffect, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { AnswerPad } from '../answer-pad.tsx'
import { useMaker, useMissed } from '../hooks.ts'
import { Press } from '../press.tsx'
import type { PlayProps } from '../types.ts'

const STEPS = 12
const SAFE = [4, 8]
const TINT = ['#c62f3b', '#1f63d6', '#e0a100', '#1b7f3b', '#6929c4', '#d02670']
export default function Ladder({ ifp, setStatus, finish }: PlayProps) {
  const next = useMaker(ifp)
  const missed = useMissed()
  const [n, setN] = useState(0)
  const [q, setQ] = useState(next)
  const [hidden, setHidden] = useState<string[]>([])
  const [used, setUsed] = useState<string[]>([])
  const [vote, setVote] = useState(false)
  useEffect(() => setStatus(`Anak tangga ${n + 1} dari ${STEPS}`), [n, setStatus])
  const fresh = () => {
    setQ(next())
    setHidden([])
    setVote(false)
  }
  const [tries, setTries] = useState(0)
  const answered = (ok: boolean) => {
    if (!ok) {
      missed.add(q)
      const back = SAFE.filter((s) => s <= n).at(-1) ?? 0
      if (tries + 1 >= 5) return finish({ summary: `Sampai di anak tangga ${n}.`, review: missed.list() })
      setTries(tries + 1)
      setN(back)
      fresh()
      return
    }
    if (n + 1 === STEPS) return finish({ summary: 'Kelas ini sampai di anak tangga teratas.', review: missed.list() })
    setN(n + 1)
    fresh()
  }
  const help = (id: string) => {
    setUsed([...used, id])
    if (id === 'half')
      setHidden(
        shuffle(
          q.options.filter((o) => o !== q.answer),
          Math.random,
        ).slice(0, Math.max(1, q.options.length - 2)),
      )
    if (id === 'swap') fresh()
    if (id === 'vote') setVote(true)
  }
  const HELP = [
    { id: 'half', name: 'Kurangi pilihan', off: q.options.length < 3 },
    { id: 'vote', name: 'Tanya kelas' },
    { id: 'swap', name: 'Ganti soal' },
  ]
  return (
    <div className="grid h-full min-h-0 gap-[1em] p-[1.2em] lg:grid-cols-[minmax(0,1fr)_16em]">
      <div className="flex min-h-0 flex-col gap-[0.8em]">
        <div className="min-h-0 flex-1">
          <AnswerPad question={q} onDone={answered} hidden={hidden} />
        </div>
        {vote && (
          <p role="status" className="rounded-[1em] bg-accent p-[0.8em] text-center">
            Minta kelas mengangkat jari: satu untuk A, dua untuk B, tiga untuk C, empat untuk D. Bandingkan alasannya dulu.
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-[0.5em]">
          {HELP.map((h) => (
            <Press
              key={h.id}
              disabled={used.includes(h.id) || h.off}
              onPress={() => help(h.id)}
              className="btn btn-quiet min-h-[3em] px-[1.2em] font-medium disabled:text-muted-foreground disabled:line-through"
            >
              {h.name}
            </Press>
          ))}
        </div>
      </div>
      <ol className="flex min-h-0 flex-row-reverse items-end gap-[0.2em] max-lg:order-first lg:flex-col lg:items-stretch" aria-label="Tangga">
        {Array.from({ length: STEPS }, (_, i) => STEPS - i).map((s) => {
          const safe = SAFE.includes(s),
            here = s === n + 1,
            done = s <= n
          return (
            <li
              key={s}
              aria-current={here ? 'step' : undefined}
              className={cn(
                'relative flex min-h-0 flex-1 items-center justify-center rounded-[0.7em] px-[0.6em] py-[0.2em] font-display font-bold text-white shadow-[0_0.16em_0_rgb(43_29_26/.18)] lg:justify-between',
                safe && 'lg:mx-[-0.6em]',
                here && 'outline-3 outline-offset-2 outline-primary',
              )}
              style={{
                background: done ? '#c49a62' : TINT[(s - 1) % TINT.length],
                width: safe ? undefined : `${62 + s * 3}%`,
                marginInline: safe ? undefined : 'auto',
              }}
            >
              <b className="tnum">{s}</b>
              <span className="t-small max-lg:hidden">{safe ? 'Aman' : s === STEPS ? 'Puncak' : ''}</span>
              {safe && (
                <span
                  className="absolute -top-[0.15em] right-[0.4em] h-[1.1em] w-[0.7em] bg-[#fff7ea]"
                  style={{ clipPath: 'polygon(0 0,100% 50%,0 100%)' }}
                  aria-hidden="true"
                />
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
