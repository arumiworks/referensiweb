import { motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { Keyboard } from '../keyboard.tsx'
import type { PlayProps } from '../types.ts'
import { markGuess, wordsOf } from '../words.ts'

const TRIES = 6
export default function Secret({ ifp, setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [w] = useState(
    () =>
      shuffle(
        wordsOf(ifp).filter((x) => x.word.length >= 4),
        Math.random,
      )[0]!,
  )
  const [guesses, setGuesses] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const n = w.word.length
  const over = guesses.includes(w.word) || guesses.length === TRIES
  useEffect(() => setStatus(`Tebakan ${Math.min(guesses.length + 1, TRIES)} dari ${TRIES}`), [guesses, setStatus])
  const marks = useMemo(() => {
    const m: Record<string, 0 | 1 | 2> = {}
    for (const g of guesses)
      markGuess(g, w.word).forEach((s, i) => {
        const c = g[i]!
        if ((m[c] ?? -1) < s) m[c] = s
      })
    return m
  }, [guesses, w])
  const enter = () => {
    if (draft.length < n || over) return
    const g = [...guesses, draft]
    setGuesses(g)
    setDraft('')
    const win = draft === w.word
    if (win || g.length === TRIES)
      after(
        () =>
          finish({
            summary: win ? `Kata "${w.word.toLowerCase()}" ditemukan pada tebakan ke-${g.length}.` : `Kata rahasianya "${w.word.toLowerCase()}".`,
            review: [{ q: w.clue, a: w.word.toLowerCase() }],
          }),
        1500,
      )
  }
  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)_auto] gap-[0.8em] p-[1em]">
      <p className="t-question text-center text-[1.5em]!">{w.clue}</p>
      <div className="mx-auto grid min-h-0 content-center gap-[0.3em]" role="group" aria-label="Tebakan">
        {Array.from({ length: TRIES }, (_, row) => {
          const g = guesses[row],
            m = g ? markGuess(g, w.word) : null,
            t = g ?? (row === guesses.length ? draft : '')
          return (
            <div key={row} className="flex min-h-0 justify-center gap-[0.3em]">
              {Array.from({ length: n }, (_, i) => (
                <motion.span
                  key={i}
                  initial={false}
                  animate={m ? { rotateX: [90, 0] } : {}}
                  transition={{ delay: i * 0.08, duration: 0.25 }}
                  style={{ width: `min(3.3em, ${84 / n}vw)` }}
                  aria-label={t[i] ? `${t[i]}${m ? ['', ', di tempat lain', ', tepat'][m[i]!] || ', tidak ada' : ''}` : 'kosong'}
                  className={cn(
                    'grid aspect-square place-items-center rounded-[0.4em] border-2 font-semibold',
                    !m && 'border-[#c49a62] bg-[#fff7ea]',
                    m?.[i] === 2 && 'border-correct bg-correct text-white',
                    m?.[i] === 1 && 'border-dashed border-ink bg-[#fff4c2]',
                    m?.[i] === 0 && 'border-line bg-line text-muted-foreground',
                  )}
                >
                  <span className="text-[1.5em] leading-none">{t[i]}</span>
                </motion.span>
              ))}
            </div>
          )
        })}
      </div>
      <Keyboard marks={marks} onKey={(c) => !over && draft.length < n && setDraft(draft + c)} onDelete={() => setDraft(draft.slice(0, -1))} onEnter={enter} />
    </div>
  )
}
