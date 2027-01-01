import { useEffect, useRef, useState } from 'react'
import { AnswerPad } from '../answer-pad.tsx'
import { useMaker, useMissed } from '../hooks.ts'
import type { PlayProps } from '../types.ts'

const TOTAL = 10
export default function Quiz({ ifp, setStatus, finish }: PlayProps) {
  const next = useMaker(ifp)
  const missed = useMissed()
  const [n, setN] = useState(0)
  const [q, setQ] = useState(next)
  const right = useRef(0)
  useEffect(() => setStatus(`Soal ${n + 1} dari ${TOTAL}`), [n, setStatus])
  const done = (ok: boolean) => {
    if (ok) right.current++
    else missed.add(q)
    if (n + 1 === TOTAL) return finish({ summary: `${right.current} dari ${TOTAL} jawaban tepat.`, review: missed.list() })
    setN(n + 1)
    setQ(next())
  }
  return (
    <div className="flex h-full flex-col gap-[1em] p-[1.4em] lg:px-[6em]">
      <div className="flex gap-[0.4em]" aria-hidden="true">
        {Array.from({ length: TOTAL }, (_, i) => (
          <span key={i} className={`h-[0.4em] flex-1 rounded-full ${i <= n ? 'bg-primary' : 'bg-border'}`} />
        ))}
      </div>
      <AnswerPad key={n} question={q} onDone={done} />
    </div>
  )
}
