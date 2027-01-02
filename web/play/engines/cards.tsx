import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { MotionPress, Press } from '../press.tsx'
import type { PlayProps } from '../types.ts'

const PER = 8
export default function Cards({ ifp, setStatus, finish }: PlayProps) {
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState<number | null>(null)
  const [seen, setSeen] = useState<number[]>([])
  const pages = Math.ceil(ifp.terms.length / PER)
  useEffect(() => setStatus(`${seen.length} dari ${ifp.terms.length} kartu dibuka`), [seen, ifp, setStatus])
  const show = (i: number) => {
    setOpen(i)
    if (!seen.includes(i)) setSeen([...seen, i])
  }
  const items = ifp.terms.map((t, i) => ({ ...t, i })).slice(page * PER, page * PER + PER)
  const picture = open === null ? undefined : ifp.media?.find((m) => m.slot === 'term' && m.term === ifp.terms[open]!.term)
  return (
    <div className="relative flex h-full min-h-0 flex-col gap-[0.8em] p-[1.2em]">
      <div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-2 gap-[0.7em] lg:grid-cols-4" role="group" aria-label="Kartu">
        {items.map((t) => (
          <MotionPress
            layoutId={`card-${t.i}`}
            key={t.i}
            onPress={() => show(t.i)}
            className={cn(
              'btn btn-quiet t-answer grid min-h-0 place-items-center rounded-[1em] p-[0.6em] text-center text-[1.6em] wrap-anywhere',
              seen.includes(t.i) && 'opacity-70',
            )}
          >
            {t.term}
          </MotionPress>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-[0.6em]">
        {pages > 1 &&
          Array.from({ length: pages }, (_, i) => (
            <Press
              key={i}
              aria-pressed={page === i}
              aria-label={`Halaman ${i + 1}`}
              onPress={() => setPage(i)}
              className={cn('btn tnum min-h-[3em] min-w-[3em] font-bold', page === i ? 'btn-main' : 'btn-quiet')}
            >
              {i + 1}
            </Press>
          ))}
        {seen.length === ifp.terms.length && (
          <Press onPress={() => finish({ summary: `${ifp.terms.length} kartu sudah dibahas.` })} className="btn btn-main min-h-[3em] px-[1.4em] font-bold">
            Selesai membahas
          </Press>
        )}
      </div>
      <AnimatePresence>
        {open !== null && (
          <motion.div
            className="absolute inset-0 grid place-items-center bg-ink/40 p-[6%]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              layoutId={`card-${open}`}
              role="dialog"
              aria-modal="true"
              aria-label={ifp.terms[open]!.term}
              className={cn(
                'flex h-full max-h-full min-h-0 w-full flex-col justify-center gap-[1em] overflow-hidden border border-line bg-surface p-[2em] text-center shadow-float',
                picture ? 'max-w-[72em] lg:flex-row lg:items-stretch lg:gap-[1.4em] lg:text-left' : 'max-w-[52em]',
              )}
            >
              {picture && (
                <div className="flex h-full min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden">
                  <img src={picture.url} alt={picture.alt} className="h-full w-full object-contain" />
                </div>
              )}
              <div className={cn('flex shrink-0 flex-col justify-center gap-[1em]', picture && 'lg:w-[18em]')}>
                <h2 className="text-[3.2em] wrap-anywhere">{ifp.terms[open]!.term}</h2>
                <p className={cn('mx-auto max-w-[26em] text-[1.7em] text-muted-foreground', picture && 'lg:mx-0')}>{ifp.terms[open]!.meaning}</p>
                <div className={cn('mt-[1em] flex flex-wrap justify-center gap-[0.6em]', picture && 'lg:justify-start')}>
                  <Press onPress={() => setOpen(null)} className="t-answer key border-2 border-line-strong px-[1.4em]">
                    Tutup kartu
                  </Press>
                  <Press
                    onPress={() => {
                      const n = (open + 1) % ifp.terms.length
                      setPage(Math.floor(n / PER))
                      show(n)
                    }}
                    className="t-answer key bg-action hover:bg-action-hover px-[1.4em] text-white"
                  >
                    Kartu berikutnya
                  </Press>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
