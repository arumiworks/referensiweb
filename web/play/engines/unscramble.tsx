import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { MotionPress, Press } from '../press.tsx'
import type { PlayProps } from '../types.ts'
import { wordsOf } from '../words.ts'

export default function Unscramble({ ifp, setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [words] = useState(() => shuffle(wordsOf(ifp), Math.random).slice(0, 8))
  const [n, setN] = useState(0)
  const w = words[n]!
  const tiles = useMemo(() => {
    for (let i = 0; i < 20; i++) {
      const s = shuffle([...w.word], Math.random)
      if (s.join('') !== w.word) return s
    }
    return [...w.word]
  }, [w])
  const box = { width: `min(2.2em, ${78 / tiles.length}vw)` }
  const [used, setUsed] = useState<number[]>([])
  const [state, setState] = useState<'type' | 'right' | 'wrong'>('type')
  const slip = useRef(false)
  const right = useRef(0)
  const missed = useRef<{ q: string; a: string }[]>([])
  useEffect(() => setStatus(`Kata ${n + 1} dari ${words.length}`), [n, words, setStatus])
  const move = () => {
    if (n + 1 === words.length)
      return finish({ summary: `${right.current} dari ${words.length} kata tersusun sekali coba.`, review: missed.current.slice(0, 5) })
    slip.current = false
    setUsed([])
    setState('type')
    setN(n + 1)
  }
  const miss = () => {
    if (!slip.current) missed.current.push({ q: w.clue, a: w.word.toLowerCase() })
    slip.current = true
  }
  const tap = (i: number) => {
    if (state !== 'type' || used.includes(i)) return
    const u = [...used, i]
    setUsed(u)
    if (u.length < tiles.length) return
    if (u.map((k) => tiles[k]).join('') === w.word) {
      if (!slip.current) right.current++
      setState('right')
      after(move, 1200)
    } else {
      miss()
      setState('wrong')
      after(() => {
        setUsed([])
        setState('type')
      }, 1100)
    }
  }
  const hint = () => {
    miss()
    const ok = used.findIndex((k, i) => tiles[k] !== w.word[i])
    const keep = ok < 0 ? used : used.slice(0, ok)
    const k = tiles.findIndex((c, i) => c === w.word[keep.length] && !keep.includes(i))
    const u = [...keep, k]
    if (u.length === tiles.length) {
      setUsed(u)
      setState('right')
      after(move, 1200)
    } else setUsed(u)
  }
  return (
    <div className="flex h-full flex-col items-center justify-center gap-[1.6em] p-[1.4em]">
      <p className="t-question max-w-[24em] text-center">{w.clue}</p>
      <motion.div className="flex flex-wrap justify-center gap-[0.35em]" animate={state === 'wrong' ? { x: [0, -10, 10, 0] } : { x: 0 }}>
        {tiles.map((_, i) => (
          <Press
            key={i}
            style={box}
            onPress={() => state === 'type' && setUsed(used.filter((__, k) => k !== i))}
            aria-label={used[i] === undefined ? `Kotak ${i + 1} kosong` : `Lepas ${tiles[used[i]!]}`}
            className={cn(
              'grid aspect-square place-items-center rounded-[0.45em] border-[0.14em] text-[2em] font-semibold shadow-[0_0.16em_0_#c49a62]',
              state === 'right'
                ? 'border-correct bg-correct text-white shadow-none'
                : state === 'wrong'
                  ? 'border-error bg-error-soft text-error'
                  : 'border-[#fff7ea] bg-[#e7c48a]',
            )}
          >
            {used[i] === undefined ? '' : tiles[used[i]!]}
          </Press>
        ))}
      </motion.div>
      <div className="flex flex-wrap justify-center gap-[0.35em]" role="group" aria-label="Huruf acak">
        {tiles.map((c, i) => (
          <MotionPress
            key={`${n}-${i}`}
            style={box}
            layout
            whileTap={{ scale: 0.92 }}
            disabled={used.includes(i)}
            onPress={() => tap(i)}
            className="grid aspect-square place-items-center rounded-[0.45em] border-[0.14em] border-[#fff7ea] bg-[#e7c48a] text-[2em] font-semibold shadow-[0_0.16em_0_#c49a62] disabled:border-border disabled:bg-transparent disabled:text-transparent disabled:shadow-none"
          >
            {c}
          </MotionPress>
        ))}
      </div>
      <Press disabled={state !== 'type'} onPress={hint} className="btn btn-quiet min-h-[3em] px-[1.3em] font-bold">
        Beri satu huruf
      </Press>
      <p className="sr-only" aria-live="polite">
        {state === 'right' ? 'Tepat.' : state === 'wrong' ? 'Belum tepat, coba lagi.' : ''}
      </p>
    </div>
  )
}
