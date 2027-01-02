import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { clip, MAX_OPTION, MAX_Q, MAX_QUESTIONS, MIN_PLAY, type OwnQuestion, problemOf, readyQuestion } from '../../shared/teacher-questions.ts'
import { Icon } from '../components/icon.tsx'
import { cn } from '../lib/cn.ts'
import { useMotion } from '../lib/motion.tsx'
import { Press } from './press.tsx'
import { loadOwn, saveOwn } from './teacher-store.ts'
import { TextKeyboard } from './text-keyboard.tsx'
import { Act } from './ui.tsx'

const PAGE = 6
const FIELDS = ['Soal', 'Jawaban benar', 'Jawaban lain', 'Jawaban lain', 'Jawaban lain'] as const
const emptyDraft = (): string[] => ['', '', '', '', '']

type Draft = { at: number | null; parts: string[]; field: number }

/** Teacher types questions on the 16 by 9 board. They stay in this browser. */
export function OwnBoard() {
  const [questions, setQuestions] = useState<OwnQuestion[]>(() => loadOwn())
  const [draft, setDraft] = useState<Draft | null>(null)
  const [page, setPage] = useState(1)
  const [note, setNote] = useState('')
  const { still, toggle } = useMotion()
  const go = useNavigate()
  const root = useRef<HTMLDivElement>(null)
  const [full, setFull] = useState(false)
  useEffect(() => {
    const on = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])
  const pages = Math.max(1, Math.ceil(questions.length / PAGE))
  const shown = questions.slice((page - 1) * PAGE, page * PAGE)
  const persist = (next: OwnQuestion[]) => {
    setQuestions(next)
    saveOwn(next)
    setPage((p) => Math.min(p, Math.max(1, Math.ceil(next.length / PAGE))))
  }
  const startNew = () => {
    if (questions.length >= MAX_QUESTIONS) {
      setNote('Soal di papan ini sudah penuh. Hapus satu soal, lalu tambah yang baru.')
      return
    }
    setNote('')
    setDraft({ at: null, parts: emptyDraft(), field: 0 })
  }
  const startEdit = (i: number) => {
    const item = questions[i]!
    const parts = emptyDraft()
    parts[0] = item.q
    item.options.forEach((o, n) => {
      parts[n + 1] = o
    })
    setNote('')
    setDraft({ at: i, parts, field: 0 })
  }
  const write = (chunk: string) => {
    if (!draft) return
    const max = draft.field === 0 ? MAX_Q : MAX_OPTION
    const parts = [...draft.parts]
    parts[draft.field] = clip(parts[draft.field]! + chunk, max)
    setDraft({ ...draft, parts })
  }
  const erase = () => {
    if (!draft) return
    const parts = [...draft.parts]
    parts[draft.field] = parts[draft.field]!.slice(0, -1)
    setDraft({ ...draft, parts })
  }
  const saveDraft = () => {
    if (!draft) return
    const item = { q: draft.parts[0]!, options: draft.parts.slice(1) }
    const problem = problemOf(item)
    if (problem) {
      setNote(problem)
      return
    }
    const ready = readyQuestion(item)!
    const next = [...questions]
    if (draft.at === null) next.push(ready)
    else next[draft.at] = ready
    persist(next)
    setDraft(null)
    setNote('')
  }
  const remove = (i: number) => {
    persist(questions.filter((_, n) => n !== i))
    setNote('')
  }
  const play = questions.length >= MIN_PLAY

  return (
    <div className="play-stage">
      <div ref={root} className="play text-foreground" data-kind="soal">
        <main className="relative flex min-h-0 flex-col overflow-hidden px-[1.4em] pt-[0.8em]">
          <header className="flex items-baseline justify-between gap-[1em]">
            <h1 className="font-display text-[1.7em] font-extrabold">Soal sendiri</h1>
            <p className="tnum font-display text-[1.15em] font-bold">{questions.length} soal</p>
          </header>
          <p className="mt-[0.2em] text-[1.05em] text-muted-foreground">Soal ini hanya tersimpan di papan ini.</p>
          {draft ? (
            <div className="mt-[0.4em] grid min-h-0 flex-1 grid-rows-[auto_auto_auto_minmax(0,1fr)] gap-[0.35em]">
              <div className="grid gap-[0.28em]">
                {FIELDS.map((label, i) => (
                  <Press
                    key={`${label}-${i}`}
                    onPress={() => setDraft({ ...draft, field: i })}
                    aria-pressed={draft.field === i}
                    className={cn('btn flex min-h-[2.7em] items-center gap-[0.6em] px-[0.7em] text-left', draft.field === i ? 'btn-main' : 'btn-quiet')}
                  >
                    <span className="w-[8.2em] shrink-0 font-display text-[0.95em] font-bold">{label}</span>
                    <span className={cn('min-w-0 flex-1 truncate text-[1.05em] font-semibold', !draft.parts[i] && 'opacity-70')}>
                      {draft.parts[i] || 'Ketik di sini'}
                    </span>
                  </Press>
                ))}
              </div>
              <p className="min-h-[1.3em] text-[1.02em]" aria-live="polite">
                {note}
              </p>
              <div className="flex justify-end gap-[0.5em]">
                <Act
                  quiet
                  onPress={() => {
                    setDraft(null)
                    setNote('')
                  }}
                >
                  Batal
                </Act>
                <Act onPress={saveDraft}>Simpan soal</Act>
              </div>
              <div className="min-h-0">
                <TextKeyboard onKey={write} onDelete={erase} onNext={() => setDraft({ ...draft, field: Math.min(4, draft.field + 1) })} />
              </div>
            </div>
          ) : (
            <div className="mt-[0.6em] flex min-h-0 flex-1 flex-col">
              {questions.length === 0 ? (
                <p className="grid flex-1 place-items-center text-center text-[1.25em] font-semibold">Belum ada soal. Tekan Tambah soal, lalu ketik soalnya.</p>
              ) : (
                <ol className="grid min-h-0 flex-1 content-start gap-[0.4em]">
                  {shown.map((item, n) => {
                    const i = (page - 1) * PAGE + n
                    return (
                      <li key={`${item.q}-${i}`} className="flex items-stretch gap-[0.4em]">
                        <Press
                          onPress={() => startEdit(i)}
                          className="btn btn-quiet flex min-h-[3.1em] min-w-0 flex-1 items-center px-[0.8em] text-left text-[1.1em] font-semibold"
                        >
                          <span className="truncate">{item.q}</span>
                        </Press>
                        <Press onPress={() => remove(i)} className="btn btn-quiet min-h-[3.1em] px-[0.8em] font-display font-bold">
                          Hapus
                        </Press>
                      </li>
                    )
                  })}
                </ol>
              )}
              {pages > 1 && (
                <div className="mt-[0.4em] flex items-center justify-center gap-[0.5em]">
                  <Press
                    disabled={page <= 1}
                    onPress={() => setPage((p) => p - 1)}
                    className="btn btn-quiet min-h-[2.6em] px-[0.8em] font-display font-bold disabled:opacity-45"
                  >
                    Sebelumnya
                  </Press>
                  <p className="tnum font-display font-bold">
                    {page} dari {pages}
                  </p>
                  <Press
                    disabled={page >= pages}
                    onPress={() => setPage((p) => p + 1)}
                    className="btn btn-quiet min-h-[2.6em] px-[0.8em] font-display font-bold disabled:opacity-45"
                  >
                    Berikutnya
                  </Press>
                </div>
              )}
              <p className="min-h-[1.3em] py-[0.25em] text-[1.02em]" aria-live="polite">
                {note || (!play && questions.length > 0 ? 'Tulis paling sedikit dua soal, lalu pilih permainannya.' : '')}
              </p>
              <div className="flex flex-wrap items-center justify-end gap-[0.5em] pb-[0.4em]">
                <Act quiet={play} onPress={startNew}>
                  Tambah soal
                </Act>
                <Act quiet onPress={() => go('/soal-sendiri/tug')} disabled={!play}>
                  Tarik tambang
                </Act>
                <Act quiet={!play} onPress={() => go('/soal-sendiri/quiz')} disabled={!play}>
                  Kuis kilat
                </Act>
              </div>
            </div>
          )}
        </main>
        <footer className="flex items-center gap-[0.5em] px-[0.7em] py-[0.45em]">
          <Control icon="back" label="Keluar" onPress={() => go('/')} />
          <span className="ml-auto" />
          <Control icon={still ? 'play' : 'pause'} label={still ? 'Jalankan gerak' : 'Jeda gerak'} onPress={toggle} />
          <Control
            icon={full ? 'small' : 'full'}
            label={full ? 'Layar biasa' : 'Layar penuh'}
            onPress={() => {
              if (full) void document.exitFullscreen()
              else void root.current?.requestFullscreen?.().catch(() => {})
            }}
          />
        </footer>
      </div>
    </div>
  )
}

const Control = ({ icon, label, onPress }: { icon: 'back' | 'pause' | 'play' | 'full' | 'small'; label: string; onPress: () => void }) => (
  <Press
    onPress={onPress}
    aria-label={label}
    className="btn btn-quiet flex min-h-[2.8em] min-w-[2.8em] items-center justify-center gap-[0.45em] px-[0.8em] font-display font-bold"
  >
    <Icon name={icon} size="1.2em" />
    <span>{label}</span>
  </Press>
)
