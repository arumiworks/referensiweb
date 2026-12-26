import { Cancel01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { Question } from '../../shared/questions.ts'
import { Icon } from '../components/icon.tsx'
import { cn } from '../lib/cn.ts'
import { QuestionFigure } from './figure.tsx'

/** How long the answer stays on screen, so a class can read it. */
export const SHOW_RIGHT = 900
export const SHOW_WRONG = 2200
const LETTERS = ['A', 'B', 'C', 'D']

export function QuestionText({ question, className }: { question: Question; className?: string }) {
  return (
    <div className={cn('flex min-h-0 flex-col items-center justify-center gap-[0.5em] text-center', className)}>
      {question.figure && <QuestionFigure figure={question.figure} />}
      {question.hint && <p className="t-small text-secondary">{question.hint}</p>}
      <p className={cn('t-question', question.q.length > 60 && 'long')}>{question.q}</p>
    </div>
  )
}

export type Look = 'idle' | 'right' | 'wrong' | 'dim'
export function AnswerButton({ label, mark, look = 'idle', onClick, disabled, className }: { label: string; mark?: string; look?: Look; onClick?: () => void; disabled?: boolean; className?: string }) {
  return (
    <motion.button
      type="button" onClick={onClick} disabled={disabled} whileTap={{ scale: 0.97 }}
      animate={look === 'wrong' ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
      className={cn(
        'key t-answer flex w-full items-center gap-[0.7em] rounded-sm border-2 border-line-strong bg-surface px-[0.9em] py-[0.5em] text-left transition-colors duration-150',
        look === 'right' && 'border-primary bg-primary text-on-primary',
        look === 'wrong' && 'border-error text-error line-through decoration-2',
        look === 'dim' && 'border-line text-tertiary', className,
      )}
    >
      {look === 'right' ? <Icon icon={Tick02Icon} size="1.3em" /> : look === 'wrong' ? <Icon icon={Cancel01Icon} size="1.3em" /> : mark && <span className="t-small w-[1.4em] shrink-0 text-center text-tertiary">{mark}</span>}
      <span className="min-w-0 wrap-anywhere">{label}</span>
    </motion.button>
  )
}

/** One question with its answers. Reveals the right answer, waits, then calls `onDone`. */
export function AnswerPad({ question, onDone, disabled, hidden = [], columns = 2, compact }: { question: Question; onDone: (right: boolean) => void; disabled?: boolean; hidden?: string[]; columns?: 1 | 2; compact?: boolean }) {
  const [picked, setPicked] = useState<{ for: Question; option: string } | null>(null)
  const chosen = picked?.for === question ? picked.option : null
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    if (chosen === null) return
    const right = chosen === question.answer
    const t = setTimeout(() => done.current(right), right ? SHOW_RIGHT : SHOW_WRONG)
    return () => clearTimeout(t)
  }, [chosen, question])
  const look = (o: string): Look => chosen === null ? 'idle' : o === question.answer ? 'right' : o === chosen ? 'wrong' : 'dim'
  return (
    <div className={cn('flex h-full min-h-0 w-full flex-col gap-[1em]', compact && 'compact gap-[0.7em]')}>
      <QuestionText question={question} className="min-h-0 flex-1 overflow-y-auto" />
      <div className={cn('grid shrink-0 gap-[0.6em]', columns === 2 && 'sm:grid-cols-2')} role="group" aria-label="Pilihan jawaban">
        {question.options.map((o, i) => hidden.includes(o)
          ? <div key={o} className="key hidden sm:block" />
          : <AnswerButton key={o} label={o} {...(compact ? {} : { mark: LETTERS[i]! })} look={look(o)} disabled={disabled || chosen !== null} onClick={() => setPicked({ for: question, option: o })} />)}
      </div>
      <p className="sr-only" aria-live="polite">{chosen === null ? '' : chosen === question.answer ? 'Jawaban tepat.' : `Jawaban yang tepat: ${question.answer}.`}</p>
    </div>
  )
}
