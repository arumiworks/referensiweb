import { Delete02Icon } from '@hugeicons/core-free-icons'
import { useEffect, useRef } from 'react'
import { Icon } from '../components/icon.tsx'
import { cn } from '../lib/cn.ts'
import { ROWS } from './words.ts'

/** Letter board for touch. A real keyboard works as well. */
export function Keyboard({ onKey, onDelete, onEnter, enter, marks = {} }: { onKey: (c: string) => void; onDelete: () => void; onEnter?: () => void; enter?: string; marks?: Record<string, 0 | 1 | 2> }) {
  const h = useRef({ onKey, onDelete, onEnter }); h.current = { onKey, onDelete, onEnter }
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^[a-z]$/i.test(e.key)) h.current.onKey(e.key.toUpperCase()); else if (e.key === 'Backspace') h.current.onDelete(); else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) h.current.onEnter?.() }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])
  const base = 'grid min-h-[2.9em] min-w-0 place-items-center rounded-sm border border-line-strong bg-surface text-[1.15em] font-medium'
  return (
    <div className="mx-auto grid w-full max-w-[46em] gap-[0.35em]" role="group" aria-label="Papan huruf">
      {ROWS.map((row, i) => (
        <div key={row} className="flex justify-center gap-[0.35em]">
          {i === 2 && onEnter && <button type="button" onClick={onEnter} className={cn(base, 'flex-[1.9] border-primary bg-primary text-on-primary')}>{enter ?? 'Periksa'}</button>}
          {[...row].map((c) => <button key={c} type="button" onClick={() => onKey(c)} className={cn(base, 'max-w-[4em] flex-1', marks[c] === 2 && 'border-primary bg-primary text-on-primary', marks[c] === 1 && 'border-2 border-dashed border-primary', marks[c] === 0 && 'border-line bg-line text-tertiary')}>{c}</button>)}
          {i === 2 && <button type="button" onClick={onDelete} aria-label="Hapus huruf" className={cn(base, 'flex-[1.4]')}><Icon icon={Delete02Icon} size="1.2em" /></button>}
        </div>
      ))}
    </div>
  )
}
