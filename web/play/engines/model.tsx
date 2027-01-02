import { useEffect, useMemo, useState } from 'react'
import { shuffle } from '../../../shared/questions.ts'
import { cn } from '../../lib/cn.ts'
import { useMotion } from '../../lib/motion.tsx'
import { useAfter } from '../hooks.ts'
import type { Source } from '../models/stage.tsx'
import { Stage, sourceInfo } from '../models/stage.tsx'
import { Press } from '../press.tsx'
import type { PlayProps } from '../types.ts'
import { Act, Bench, Choice } from '../ui.tsx'

/** Turn a 3D object, meet its parts, then find them by name. */
export default function Model({ ifp, setStatus, finish }: PlayProps) {
  const sources = useMemo(
    (): Source[] => [...(ifp.media ?? []).filter((m) => m.slot === 'model').map((media) => ({ media })), ...(ifp.models ?? []).map((name) => ({ name }))],
    [ifp],
  )
  const { still } = useMotion(),
    after = useAfter()
  const [view, setView] = useState<'wait' | 'ready' | 'none'>('wait')
  const [n, setN] = useState(0),
    info = sourceInfo(sources[n]!)
  const [open, setOpen] = useState<string | null>(null)
  const [quiz, setQuiz] = useState<{ order: string[]; k: number; slips: string[]; hit: string | null; miss: string | null } | null>(null)
  const part = info.parts.find((p) => p.id === (quiz ? quiz.hit : open)),
    ask = quiz && info.parts.find((p) => p.id === quiz.order[quiz.k])
  useEffect(() => setStatus(quiz ? `Tebakan ${Math.min(quiz.k + 1, quiz.order.length)} dari ${quiz.order.length}` : info.title), [quiz, info.title, setStatus])
  const pick = (id: string) => {
    if (!quiz) {
      setOpen(id)
      return
    }
    if (quiz.hit) return
    if (id !== ask!.id) {
      setQuiz({ ...quiz, miss: id, slips: [...new Set([...quiz.slips, ask!.id])] })
      after(() => setQuiz((q) => q && { ...q, miss: null }), 700)
      return
    }
    setQuiz({ ...quiz, hit: id, miss: null })
  }
  const next = () => {
    if (!quiz) return
    if (quiz.k + 1 < quiz.order.length) return setQuiz({ ...quiz, k: quiz.k + 1, hit: null, miss: null })
    const again = info.parts.filter((p) => quiz.slips.includes(p.id))
    finish({
      summary: `${quiz.order.length - again.length} dari ${quiz.order.length} bagian langsung tepat.`,
      review: again.map((p) => ({ q: p.note, a: p.name })),
    })
  }
  return (
    <Bench
      board={
        <Stage
          key={n}
          source={sources[n]!}
          still={still}
          marks={quiz ? 'numbers' : 'names'}
          picked={quiz ? quiz.hit : open}
          wrong={quiz?.miss ?? null}
          onPick={pick}
          onState={setView}
        />
      }
    >
      {quiz ? (
        <section className="grid gap-[0.8em]" aria-label="Tebak bagian">
          <p className="text-[1.15em] text-muted-foreground">Sentuh bagian ini</p>
          <p className="text-[2.2em] leading-tight font-semibold wrap-anywhere">{ask!.name}</p>
          <p role="status" className={cn('min-h-[3em] text-[1.15em]', quiz.miss && 'text-error')}>
            {quiz.hit ? `Tepat. ${part!.note}` : quiz.miss ? 'Belum tepat. Putar bendanya, lalu coba lagi.' : ''}
          </p>
          {quiz.hit && <Act onPress={next}>{quiz.k + 1 < quiz.order.length ? 'Bagian berikutnya' : 'Selesai'}</Act>}
          {!quiz.hit && (
            <Act quiet onPress={() => setQuiz(null)}>
              Lihat nama lagi
            </Act>
          )}
        </section>
      ) : (
        <>
          {sources.length > 1 && (
            <Choice
              label="Benda"
              value={n}
              options={sources.map((s, i) => [i, sourceInfo(s).title] as const)}
              onChange={(i) => {
                setN(i)
                setOpen(null)
              }}
            />
          )}
          <div role="status" className="min-h-[6em] bg-surface p-[1em]">
            {part ? (
              <>
                <p className="text-[1.5em] font-semibold">{part.name}</p>
                <p className="mt-[0.2em] text-[1.15em]">{part.note}</p>
              </>
            ) : (
              <p className="text-[1.15em]">{view === 'none' ? '' : 'Putar bendanya dengan jari. '}Sentuh satu nama untuk membaca keterangannya.</p>
            )}
          </div>
          <div className="flex flex-wrap gap-[0.4em]" role="group" aria-label="Bagian">
            {info.parts.map((p) => (
              <Press
                key={p.id}
                aria-pressed={open === p.id}
                onPress={() => setOpen(p.id)}
                className={cn(
                  'btn min-h-[max(2.6em,44px)] px-[0.8em] font-medium',
                  open === p.id ? 'btn-main' : 'bg-[#fff7ea] text-foreground shadow-[0_0.2em_0_var(--color-border)]',
                )}
              >
                {p.name}
              </Press>
            ))}
          </div>
          {view !== 'none' && (
            <Act
              onPress={() => {
                setOpen(null)
                setQuiz({
                  order: shuffle(
                    info.parts.map((p) => p.id),
                    Math.random,
                  ),
                  k: 0,
                  slips: [],
                  hit: null,
                  miss: null,
                })
              }}
            >
              Tebak bagian
            </Act>
          )}
          {info.note && <p className="t-small text-muted-foreground">{info.note}</p>}
          {'media' in sources[n]! && sources[n]!.media.credit && <p className="t-small text-muted-foreground">{sources[n]!.media.credit}</p>}
        </>
      )}
    </Bench>
  )
}
