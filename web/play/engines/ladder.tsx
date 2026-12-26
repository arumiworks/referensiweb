import { useEffect, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { AnswerPad } from '../answer-pad.tsx'
import { useMaker, useMissed } from '../hooks.ts'
import type { PlayProps } from '../types.ts'

const STEPS = 12
const SAFE = [4, 8]
export default function Ladder({ ifp, setStatus, finish }: PlayProps) {
  const next = useMaker(ifp)
  const missed = useMissed()
  const [n, setN] = useState(0)
  const [q, setQ] = useState(next)
  const [hidden, setHidden] = useState<string[]>([])
  const [used, setUsed] = useState<string[]>([])
  const [vote, setVote] = useState(false)
  useEffect(() => setStatus(`Anak tangga ${n + 1} dari ${STEPS}`), [n, setStatus])
  const fresh = () => { setQ(next()); setHidden([]); setVote(false) }
  const [tries, setTries] = useState(0)
  const answered = (ok: boolean) => {
    if (!ok) { missed.add(q); const back = SAFE.filter((s) => s <= n).at(-1) ?? 0; if (tries + 1 >= 5) return finish({ summary: `Sampai di anak tangga ${n}.`, review: missed.list() }); setTries(tries + 1); setN(back); fresh(); return }
    if (n + 1 === STEPS) return finish({ summary: 'Kelas ini sampai di anak tangga teratas.', review: missed.list() })
    setN(n + 1); fresh()
  }
  const help = (id: string) => {
    setUsed([...used, id])
    if (id === 'half') setHidden(shuffle(q.options.filter((o) => o !== q.answer), Math.random).slice(0, Math.max(1, q.options.length - 2)))
    if (id === 'swap') fresh()
    if (id === 'vote') setVote(true)
  }
  const HELP = [{ id: 'half', name: 'Kurangi pilihan', off: q.options.length < 3 }, { id: 'vote', name: 'Tanya kelas' }, { id: 'swap', name: 'Ganti soal' }]
  return (
    <div className="grid h-full min-h-0 gap-[1em] p-[1.2em] lg:grid-cols-[minmax(0,1fr)_14em]">
      <div className="flex min-h-0 flex-col gap-[0.8em]">
        <div className="min-h-0 flex-1"><AnswerPad question={q} onDone={answered} hidden={hidden} /></div>
        {vote && <p role="status" className="rounded-sm border border-line bg-surface p-[0.8em] text-center">Minta kelas mengangkat jari: satu untuk A, dua untuk B, tiga untuk C, empat untuk D. Bandingkan alasannya dulu.</p>}
        <div className="flex flex-wrap justify-center gap-[0.5em]">{HELP.map((h) => <button key={h.id} type="button" disabled={used.includes(h.id) || h.off} onClick={() => help(h.id)} className="min-h-[3em] rounded-sm border border-line-strong bg-surface px-[1.2em] font-medium disabled:text-tertiary disabled:line-through">{h.name}</button>)}</div>
      </div>
      <ol className="flex min-h-0 flex-row-reverse gap-[0.25em] max-lg:order-first lg:flex-col" aria-label="Tangga">
        {Array.from({ length: STEPS }, (_, i) => STEPS - i).map((s) => <li key={s} aria-current={s === n + 1 ? 'step' : undefined} className={cn('tnum flex min-h-0 flex-1 items-center justify-center rounded-sm border border-line px-[0.6em] py-[0.2em] lg:justify-between', s <= n && 'bg-line', s === n + 1 && 'border-primary bg-primary text-on-primary')}><b className="font-semibold">{s}</b><span className="t-small max-lg:hidden">{SAFE.includes(s) ? 'Tangga aman' : s === STEPS ? 'Puncak' : ''}</span></li>)}
      </ol>
    </div>
  )
}
