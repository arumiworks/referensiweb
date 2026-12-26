import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import type { PlayProps } from '../types.ts'
import { wordsOf } from '../words.ts'

export default function Unscramble({ ifp, setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [words] = useState(() => shuffle(wordsOf(ifp), Math.random).slice(0, 8))
  const [n, setN] = useState(0)
  const w = words[n]!
  const tiles = useMemo(() => { for (let i = 0; i < 20; i++) { const s = shuffle([...w.word], Math.random); if (s.join('') !== w.word) return s } return [...w.word] }, [w])
  const box = { width: `min(2.2em, ${78 / tiles.length}vw)` }
  const [used, setUsed] = useState<number[]>([])
  const [state, setState] = useState<'type' | 'right' | 'wrong'>('type')
  const slip = useRef(false)
  const right = useRef(0)
  const missed = useRef<{ q: string; a: string }[]>([])
  useEffect(() => setStatus(`Kata ${n + 1} dari ${words.length}`), [n, words, setStatus])
  const move = () => { if (n + 1 === words.length) return finish({ summary: `${right.current} dari ${words.length} kata tersusun sekali coba.`, review: missed.current.slice(0, 5) }); slip.current = false; setUsed([]); setState('type'); setN(n + 1) }
  const miss = () => { if (!slip.current) missed.current.push({ q: w.clue, a: w.word.toLowerCase() }); slip.current = true }
  const tap = (i: number) => {
    if (state !== 'type' || used.includes(i)) return
    const u = [...used, i]; setUsed(u)
    if (u.length < tiles.length) return
    if (u.map((k) => tiles[k]).join('') === w.word) { if (!slip.current) right.current++; setState('right'); after(move, 1200) } else { miss(); setState('wrong'); after(() => { setUsed([]); setState('type') }, 1100) }
  }
  const hint = () => { miss(); const ok = used.findIndex((k, i) => tiles[k] !== w.word[i]); const keep = ok < 0 ? used : used.slice(0, ok); const k = tiles.findIndex((c, i) => c === w.word[keep.length] && !keep.includes(i)); const u = [...keep, k]; if (u.length === tiles.length) { setUsed(u); setState('right'); after(move, 1200) } else setUsed(u) }
  return (
    <div className="flex h-full flex-col items-center justify-center gap-[1.6em] p-[1.4em]">
      <p className="t-question max-w-[24em] text-center">{w.clue}</p>
      <motion.div className="flex flex-wrap justify-center gap-[0.35em]" animate={state === 'wrong' ? { x: [0, -10, 10, 0] } : { x: 0 }}>{tiles.map((_, i) => <button key={i} type="button" style={box} onClick={() => state === 'type' && setUsed(used.filter((__, k) => k !== i))} aria-label={used[i] === undefined ? `Kotak ${i + 1} kosong` : `Lepas ${tiles[used[i]!]}`} className={cn('grid aspect-square place-items-center rounded-sm border-2 text-[2em] font-semibold max-sm:text-[1.25em]', state === 'right' ? 'border-primary bg-primary text-on-primary' : state === 'wrong' ? 'border-error text-error' : 'border-line-strong bg-surface')}>{used[i] === undefined ? '' : tiles[used[i]!]}</button>)}</motion.div>
      <div className="flex flex-wrap justify-center gap-[0.35em]" role="group" aria-label="Huruf acak">{tiles.map((c, i) => <motion.button key={`${n}-${i}`} type="button" style={box} layout whileTap={{ scale: 0.92 }} disabled={used.includes(i)} onClick={() => tap(i)} className="grid aspect-square place-items-center rounded-sm border-2 border-primary bg-surface text-[2em] font-semibold disabled:border-line disabled:text-transparent max-sm:text-[1.25em]">{c}</motion.button>)}</div>
      <button type="button" disabled={state !== 'type'} onClick={hint} className="min-h-[3em] rounded-sm border border-line-strong bg-surface px-[1.3em] font-medium">Beri satu huruf</button>
      <p className="sr-only" aria-live="polite">{state === 'right' ? 'Tepat.' : state === 'wrong' ? 'Belum tepat, coba lagi.' : ''}</p>
    </div>
  )
}
