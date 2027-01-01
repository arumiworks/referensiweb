import { useEffect, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { Press } from '../press.tsx'
import { TEAMS } from '../teams.tsx'
import type { PlayProps } from '../types.ts'
import { wordSearch, wordsOf } from '../words.ts'

export default function WordSearch({ ifp, setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [g] = useState(() => wordSearch(shuffle(wordsOf(ifp), Math.random).slice(0, 7)))
  const [first, setFirst] = useState<number | null>(null)
  const [found, setFound] = useState<number[]>([])
  const [bad, setBad] = useState(false)
  useEffect(() => setStatus(`${found.length} dari ${g.placed.length} kata`), [found, g, setStatus])
  const ends = (p: (typeof g.placed)[number]) => {
    const n = p.word.length - 1
    return [p.y * g.size + p.x, (p.y + p.dy * n) * g.size + p.x + p.dx * n]
  }
  const owner = (i: number) => g.placed.findIndex((p, k) => found.includes(k) && [...p.word].some((_, n) => (p.y + p.dy * n) * g.size + p.x + p.dx * n === i))
  const tap = (i: number) => {
    if (first === null) return setFirst(i)
    if (first === i) return setFirst(null)
    const k = g.placed.findIndex((p) => {
      const [a, b] = ends(p)
      return (a === first && b === i) || (b === first && a === i)
    })
    if (k >= 0 && !found.includes(k)) {
      const f = [...found, k]
      setFound(f)
      setFirst(null)
      if (f.length === g.placed.length) after(() => finish({ summary: `${f.length} kata ditemukan.` }), 1000)
    } else {
      setBad(true)
      after(() => {
        setBad(false)
        setFirst(null)
      }, 500)
    }
  }
  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-[1em] p-[1em] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:grid-rows-1">
      <div
        className="mx-auto grid aspect-square w-full max-w-[min(100%,55vh)] lg:h-full lg:max-h-full lg:w-auto lg:max-w-full"
        style={{ gridTemplateColumns: `repeat(${g.size}, 1fr)` }}
        role="group"
        aria-label="Kotak huruf"
      >
        {g.letters.map((c, i) => {
          const o = owner(i)
          return (
            <Press
              key={i}
              onPress={() => tap(i)}
              aria-label={`${c}, baris ${Math.floor(i / g.size) + 1} kolom ${(i % g.size) + 1}`}
              className={cn(
                'grid min-h-0 min-w-0 place-items-center rounded-[0.35em] border border-border bg-card text-[1.5em] font-bold shadow-[0_0.08em_0_var(--color-border)]',
                o >= 0 && 'text-white',
                first === i && (bad ? 'bg-error text-white' : 'outline-3 -outline-offset-3 outline-primary'),
              )}
              style={o >= 0 ? { background: TEAMS[o % 4]!.color } : {}}
            >
              {c}
            </Press>
          )
        })}
      </div>
      <ol className="min-h-0 self-center overflow-y-auto text-[1.15em]">
        {g.placed.map((p, k) => (
          <li key={p.word} className={cn('flex gap-[0.7em] border-b border-line py-[0.55em]', found.includes(k) && 'text-muted-foreground')}>
            <b className="tnum font-semibold">{k + 1}</b>
            <span className="flex-1">{p.clue}</span>
            <span className="font-medium">{found.includes(k) ? p.word.toLowerCase() : `${p.word.length} huruf`}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
