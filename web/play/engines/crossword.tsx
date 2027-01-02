import { useEffect, useMemo, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { Keyboard } from '../keyboard.tsx'
import { Press, Tap } from '../press.tsx'
import type { PlayProps } from '../types.ts'
import { crossword, wordsOf } from '../words.ts'

export default function Crossword({ ifp, setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [g] = useState(() => crossword(wordsOf(ifp)))
  const cellsOf = (k: number) => [...g.placed[k]!.word].map((_, i) => `${g.placed[k]!.x + g.placed[k]!.dx * i},${g.placed[k]!.y + g.placed[k]!.dy * i}`)
  const key = useMemo(() => new Map(g.placed.flatMap((p, k) => cellsOf(k).map((c, i) => [c, p.word[i]!] as const))), [g])
  const num = useMemo(() => {
    const m = new Map<string, number>()
    let n = 0
    for (const p of g.placed) {
      const c = `${p.x},${p.y}`
      if (!m.has(c)) m.set(c, ++n)
    }
    return m
  }, [g])
  const [fill, setFill] = useState<Record<string, string>>({})
  const [at, setAt] = useState({ k: 0, i: 0 })
  const [checked, setChecked] = useState(false)
  const solved = (k: number, f = fill) => cellsOf(k).every((c) => f[c] === key.get(c))
  const count = g.placed.filter((_, k) => solved(k)).length
  useEffect(() => setStatus(`${count} dari ${g.placed.length} kata`), [count, g, setStatus])
  const cur = cellsOf(at.k)
  const type = (c: string) => {
    if (solved(at.k)) return
    const f = { ...fill, [cur[at.i]!]: c }
    setFill(f)
    setChecked(false)
    if (g.placed.every((_, k) => solved(k, f))) return after(() => finish({ summary: `${g.placed.length} kata terisi.` }), 1000)
    if (solved(at.k, f)) {
      const next = g.placed.findIndex((_, k) => !solved(k, f))
      return after(() => setAt({ k: next, i: 0 }), 500)
    }
    let i = at.i + 1
    while (i < cur.length - 1 && f[cur[i]!] === key.get(cur[i]!)) i++
    if (i < cur.length) setAt({ k: at.k, i })
  }
  const del = () => {
    const c = cur[at.i]!
    if (fill[c]) setFill({ ...fill, [c]: '' })
    else if (at.i > 0) {
      setFill({ ...fill, [cur[at.i - 1]!]: '' })
      setAt({ k: at.k, i: at.i - 1 })
    }
  }
  const list = (dx: number, title: string) => (
    <div>
      <h3 className="font-medium">{title}</h3>
      <ul>
        {g.placed.map(
          (p, k) =>
            p.dx === dx && (
              <li key={p.word}>
                <Press
                  aria-pressed={at.k === k}
                  onPress={() => setAt({ k, i: 0 })}
                  className={cn(
                    'btn flex min-h-[2.6em] w-full gap-[0.6em] px-[0.6em] py-[0.35em] text-left',
                    at.k === k ? 'btn-main' : 'btn-quiet',
                    solved(k) && at.k !== k && 'text-muted-foreground line-through',
                  )}
                >
                  <b className="tnum font-semibold">{num.get(`${p.x},${p.y}`)}</b>
                  {p.clue}
                </Press>
              </li>
            ),
        )}
      </ul>
    </div>
  )
  return (
    <div className="grid h-full min-h-0 grid-rows-[minmax(0,1fr)_auto] gap-[0.7em] p-[0.8em]">
      <div className="grid min-h-0 grid-rows-[minmax(0,1.2fr)_minmax(0,1fr)] gap-[1em] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:grid-rows-1">
        <svg viewBox={`-0.05 -0.05 ${g.w + 0.1} ${g.h + 0.1}`} className="size-full min-h-0 rounded-[1em] bg-[#fff7ea]" role="group" aria-label="Kotak silang">
          {[...key].map(([c]) => {
            const [x, y] = c.split(',').map(Number) as [number, number]
            const on = cur.includes(c),
              here = cur[at.i] === c,
              bad = checked && fill[c] && fill[c] !== key.get(c)
            return (
              <Tap
                as="g"
                key={c}
                onPress={() => {
                  const ks = g.placed.flatMap((_, k) => {
                    const i = cellsOf(k).indexOf(c)
                    return i >= 0 ? [{ k, i }] : []
                  })
                  setAt(ks.find((z) => z.k !== at.k && here) ?? ks.find((z) => z.k === at.k) ?? ks[0]!)
                }}
              >
                <rect x={x + 0.05} y={y + 0.08} width="0.9" height="0.9" rx="0.1" fill="#e6d8c3" />
                <rect
                  x={x + 0.04}
                  y={y + 0.04}
                  width="0.92"
                  height="0.92"
                  rx="0.1"
                  fill={here ? '#ff7a59' : on ? '#ffe0d4' : '#fff'}
                  stroke={bad ? '#c62f3b' : 'none'}
                  strokeWidth={bad ? 0.06 : 0}
                />
                {num.has(c) && (
                  <text x={x + 0.12} y={y + 0.3} fontSize="0.22" fill={here ? '#fff' : '#6b564e'}>
                    {num.get(c)}
                  </text>
                )}
                <text x={x + 0.5} y={y + 0.74} fontSize="0.58" fontWeight="700" textAnchor="middle" fill={bad ? '#c62f3b' : here ? '#fff' : '#2b1d1a'}>
                  {fill[c]}
                </text>
              </Tap>
            )
          })}
        </svg>
        <div className="grid min-h-0 content-start gap-[0.6em] overflow-y-auto sm:max-lg:grid-cols-2">
          {list(1, 'Mendatar')}
          {list(0, 'Menurun')}
        </div>
      </div>
      <Keyboard onKey={type} onDelete={del} onEnter={() => setChecked(true)} />
    </div>
  )
}
