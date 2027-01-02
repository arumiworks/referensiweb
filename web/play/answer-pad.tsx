import type { CSSProperties } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { Question } from '../../shared/questions.ts'
import { Icon } from '../components/icon.tsx'
import { cn } from '../lib/cn.ts'
import { Confetti } from './confetti.tsx'
import { QuestionFigure } from './figure.tsx'
import { MotionPress } from './press.tsx'

/** On a wide team board a tall picture stands beside the answers and a wide one gets the answers in one row. See `.pad-side` in styles.css. */
const TALL = ['clock', 'tens', 'scale']
const padOf = (q: Question) => (!q.figure || q.figure.kind === 'image' ? '' : TALL.includes(q.figure.kind) ? 'pad-side' : 'pad-row')

/** How long the answer stays on screen, so a class can read it. */
export const SHOW_RIGHT = 900
export const SHOW_WRONG = 2200
const LETTERS = ['A', 'B', 'C', 'D']

export function QuestionText({ question, className }: { question: Question; className?: string }) {
  return (
    <div className={cn('ask flex min-h-0 flex-col items-center justify-center gap-[0.5em] text-center', className)}>
      {question.figure && <QuestionFigure figure={question.figure} />}
      {question.hint && <p className="t-small text-muted-foreground">{question.hint}</p>}
      <p className={cn('t-question', question.q.length > 45 && 'long')}>{question.q}</p>
    </div>
  )
}

export type Look = 'idle' | 'right' | 'wrong' | 'dim'
export function AnswerButton({
  label,
  mark,
  look = 'idle',
  onPress,
  disabled,
  className,
}: {
  label: string
  mark?: string
  look?: Look
  onPress?: () => void
  disabled?: boolean
  className?: string
}) {
  return (
    <MotionPress
      onPress={() => onPress?.()}
      disabled={disabled}
      whileTap={{ scale: 0.97 }}
      animate={look === 'wrong' ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
      className={cn(
        'btn key t-answer flex w-full items-center gap-[0.7em] px-[0.9em] py-[0.5em] text-left',
        look === 'idle' && 'btn-answer',
        look === 'right' && 'btn-right',
        look === 'wrong' && 'btn-wrong',
        look === 'dim' && 'btn-dim',
        className,
      )}
    >
      {look === 'right' ? (
        <Icon name="right" size="1.4em" className="shrink-0" />
      ) : look === 'wrong' ? (
        <Icon name="wrong" size="1.4em" className="shrink-0" />
      ) : (
        mark && <span className="t-small w-[1.4em] shrink-0 text-center text-muted-foreground">{mark}</span>
      )}
      <span className="min-w-0 break-words">{label}</span>
    </MotionPress>
  )
}

/** One question with its answers. Reveals the right answer, waits, then calls `onDone`. */
export function AnswerPad({
  question,
  onDone,
  disabled,
  hidden = [],
  columns = 2,
  compact,
  side = true,
}: {
  question: Question
  onDone: (right: boolean) => void
  disabled?: boolean
  hidden?: string[]
  columns?: 1 | 2
  compact?: boolean
  side?: boolean
}) {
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
  const look = (o: string): Look => (chosen === null ? 'idle' : o === question.answer ? 'right' : o === chosen ? 'wrong' : 'dim')
  return (
    <div
      className={cn('relative flex h-full min-h-0 w-full flex-col gap-[1em]', compact && 'compact gap-[0.7em]', compact && side && padOf(question))}
      style={{ '--n': columns === 2 ? question.options.length : 2 } as CSSProperties}
    >
      <Confetti show={chosen === question.answer} />
      <QuestionText question={question} className="min-h-0 flex-1 overflow-hidden" />
      <div className={cn('answers grid shrink-0 gap-[0.6em]', columns === 2 && 'grid-cols-2')} role="group" aria-label="Pilihan jawaban">
        {question.options.map((o, i) =>
          hidden.includes(o) ? (
            <div key={o} className="key" />
          ) : (
            <AnswerButton
              key={o}
              label={o}
              {...(compact ? {} : { mark: LETTERS[i]! })}
              look={look(o)}
              disabled={disabled || chosen !== null}
              onPress={() => setPicked({ for: question, option: o })}
            />
          ),
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {chosen === null ? '' : chosen === question.answer ? 'Jawaban tepat.' : `Jawaban yang tepat: ${question.answer}.`}
      </p>
    </div>
  )
}
