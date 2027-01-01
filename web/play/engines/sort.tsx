import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { MotionPress, Press, Tap } from '../press.tsx'
import { TeamName } from '../teams.tsx'
import type { PlayProps } from '../types.ts'

const MAX = 12
export default function Sort(p: PlayProps) {
  return p.teams > 1 ? <SortRace {...p} /> : <SortOne {...p} />
}
function SortOne({ ifp, setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [rounds] = useState(() =>
    [...new Set(ifp.groups.map((g) => g.set))].map((s) => {
      const gs = shuffle(
        ifp.groups.filter((g) => g.set === s),
        Math.random,
      ).slice(0, 6)
      const each = Math.max(2, Math.floor(MAX / gs.length))
      return {
        names: gs.map((g) => g.name),
        cards: shuffle(
          gs.flatMap((g, i) =>
            shuffle(g.items, Math.random)
              .slice(0, each)
              .map((text) => ({ text, g: i })),
          ),
          Math.random,
        ),
      }
    }),
  )
  const [n, setN] = useState(0)
  const { names, cards } = rounds[n]!
  const [placed, setPlaced] = useState<number[]>([])
  const [picked, setPicked] = useState<number | null>(null)
  const [bad, setBad] = useState<{ card: number; bin: number } | null>(null)
  const bins = useRef<(HTMLElement | null)[]>([])
  const slips = useRef(new Set<string>())
  const review = useRef<{ q: string; a: string }[]>([])
  const total = rounds.reduce((s, r) => s + r.cards.length, 0)
  useEffect(
    () => setStatus(rounds.length > 1 ? `Babak ${n + 1} dari ${rounds.length}` : `${placed.length} dari ${cards.length} kartu`),
    [n, placed, cards, rounds, setStatus],
  )
  const drop = (card: number, bin: number) => {
    if (placed.includes(card)) return
    const c = cards[card]!
    if (c.g !== bin) {
      const k = `${n}-${card}`
      if (!slips.current.has(k)) review.current.push({ q: c.text, a: names[c.g]! })
      slips.current.add(k)
      setBad({ card, bin })
      after(() => setBad(null), 700)
      return
    }
    const p = [...placed, card]
    setPlaced(p)
    setPicked(null)
    if (p.length < cards.length) return
    after(() => {
      if (n + 1 === rounds.length)
        finish({ summary: `${total - slips.current.size} dari ${total} kartu tepat sekali coba.`, review: review.current.slice(0, 6) })
      else {
        setPlaced([])
        setN(n + 1)
      }
    }, 1200)
  }
  const dragEnd = (card: number, x: number, y: number) => {
    const b = bins.current.findIndex((e) => {
      const r = e?.getBoundingClientRect()
      return r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
    })
    if (b >= 0) drop(card, b)
  }
  return (
    <div className="grid h-full min-h-0 grid-rows-[minmax(0,1.2fr)_minmax(0,1fr)] gap-[1em] p-[1.2em]">
      <div
        className="grid min-h-0 auto-rows-fr gap-[0.7em]"
        style={{ gridTemplateColumns: `repeat(${names.length > 3 ? Math.ceil(names.length / 2) : names.length}, minmax(0, 1fr))` }}
      >
        {names.map((g, b) => (
          <section
            key={g}
            ref={(e) => {
              bins.current[b] = e
            }}
            className={cn(
              'flex min-h-0 flex-col rounded-[1.2em] border-[0.2em] bg-[#e7c48a]',
              bad?.bin === b ? 'border-error' : picked !== null ? 'border-[#8a5a2b]' : 'border-[#c49a62]',
            )}
          >
            <Press
              onPress={() => picked !== null && drop(picked, b)}
              className="t-answer min-h-[2.8em] shrink-0 px-[0.5em] font-display font-bold"
              aria-label={`Letakkan di ${g}`}
            >
              {g}
            </Press>
            <Tap
              onPress={() => picked !== null && drop(picked, b)}
              className="flex min-h-0 flex-1 flex-wrap content-start gap-[0.4em] overflow-y-auto p-[0.6em]"
            >
              {placed
                .filter((i) => cards[i]!.g === b)
                .map((i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    className="rounded-[0.6em] bg-[#fff7ea] px-[0.6em] py-[0.25em] text-[1.05em] font-medium"
                  >
                    {cards[i]!.text}
                  </motion.span>
                ))}
            </Tap>
          </section>
        ))}
      </div>
      <div
        className="flex min-h-0 flex-wrap content-center justify-center gap-[0.6em] rounded-[1.1em] bg-[#f3e2c4] p-[0.6em]"
        role="group"
        aria-label="Kartu yang belum dipilah"
      >
        {cards.map(
          (c, i) =>
            !placed.includes(i) && (
              <MotionPress
                key={`${n}-${c.text}`}
                drag
                dragSnapToOrigin
                dragMomentum={false}
                dragElastic={1}
                whileDrag={{ scale: 1.08, zIndex: 20 }}
                onDragEnd={(e: MouseEvent | TouchEvent | PointerEvent) => {
                  const p = 'changedTouches' in e ? (e as TouchEvent).changedTouches[0]! : (e as PointerEvent)
                  dragEnd(i, p.clientX, p.clientY)
                }}
                onPress={() => setPicked(picked === i ? null : i)}
                onKeyDown={(e: KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setPicked(i)
                  }
                }}
                aria-pressed={picked === i}
                animate={bad?.card === i ? { rotate: [0, -4, 4, 0] } : { rotate: 0 }}
                className={cn(
                  'btn t-answer relative min-h-[2.8em] touch-none px-[1em] wrap-anywhere',
                  bad?.card === i ? 'btn-wrong' : picked === i ? 'btn-main' : 'btn-quiet',
                )}
              >
                {c.text}
              </MotionPress>
            ),
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {bad ? 'Belum tepat, coba kelompok lain.' : ''}
      </p>
    </div>
  )
}
function SortRace({ ifp, setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [pack] = useState(() => {
    const gs = shuffle(
      ifp.groups.filter((g) => g.set === ifp.groups[0]!.set),
      Math.random,
    ).slice(0, 4)
    const names = gs.map((g) => g.name)
    const cards = shuffle(
      gs.flatMap((g, i) =>
        shuffle(g.items, Math.random)
          .slice(0, 3)
          .map((text) => ({ text, g: i })),
      ),
      Math.random,
    )
    return { names, cards }
  })
  const [placed, setPlaced] = useState<[number[], number[]]>([[], []])
  const [picked, setPicked] = useState<[number | null, number | null]>([null, null])
  const over = useRef(false)
  useEffect(() => setStatus(`Tim Lingkaran ${placed[0].length}, Tim Kotak ${placed[1].length}, dari ${pack.cards.length} kartu`), [placed, pack, setStatus])
  const drop = (team: 0 | 1, card: number, bin: number) => {
    if (over.current || placed[team].includes(card)) return
    if (pack.cards[card]!.g !== bin) return
    const next = placed.map((p, t) => (t === team ? [...p, card] : p)) as [number[], number[]]
    setPlaced(next)
    setPicked(picked.map((x, t) => (t === team ? null : x)) as [number | null, number | null])
    if (next[team].length === pack.cards.length) {
      over.current = true
      after(() => finish({ winners: [team], summary: `${team === 0 ? 'Tim Lingkaran' : 'Tim Kotak'} menempatkan semua kartu lebih dulu.` }), 800)
    }
  }
  return (
    <div className="grid h-full min-h-0 grid-cols-2">
      {([0, 1] as const).map((team) => (
        <section
          key={team}
          aria-label={team === 0 ? 'Tim Lingkaran' : 'Tim Kotak'}
          className={cn('grid min-h-0 grid-rows-[auto_minmax(0,1.15fr)_minmax(0,1fr)] gap-[0.5em] p-[0.6em]', team === 1 && 'border-l border-border')}
        >
          <TeamName team={team} score={placed[team].length} />
          <div className="grid min-h-0 grid-cols-2 gap-[0.45em]">
            {pack.names.map((g, b) => (
              <Press
                key={g}
                onPress={() => picked[team] !== null && drop(team, picked[team]!, b)}
                className="flex min-h-0 flex-col rounded-[0.9em] border-[0.16em] border-[#c49a62] bg-[#e7c48a] p-[0.5em] text-left"
              >
                <b className="font-display text-[1.25em]">{g}</b>
                <span className="text-[1.15em]">
                  {placed[team]
                    .filter((i) => pack.cards[i]!.g === b)
                    .map((i) => pack.cards[i]!.text)
                    .join(', ')}
                </span>
              </Press>
            ))}
          </div>
          <div className="flex min-h-0 flex-wrap content-center justify-center gap-[0.45em] overflow-y-auto rounded-[0.9em] bg-[#f3e2c4] p-[0.5em]">
            {pack.cards.map(
              (c, i) =>
                !placed[team].includes(i) && (
                  <Press
                    key={c.text}
                    aria-pressed={picked[team] === i}
                    onPress={() => setPicked(picked.map((x, t) => (t === team ? i : x)) as [number | null, number | null])}
                    className={cn('btn t-answer min-h-[2.8em] px-[0.8em]', picked[team] === i ? 'btn-main' : 'btn-quiet')}
                  >
                    {c.text}
                  </Press>
                ),
            )}
          </div>
        </section>
      ))}
    </div>
  )
}
