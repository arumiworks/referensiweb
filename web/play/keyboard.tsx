import { useEffect, useRef } from 'react'
import { Icon } from '../components/icon.tsx'
import { cn } from '../lib/cn.ts'
import { Press } from './press.tsx'
import { ROWS } from './words.ts'

/** Letter board for touch. A real keyboard works as well. */
export function Keyboard({
  onKey,
  onDelete,
  onEnter,
  enter,
  marks = {},
}: {
  onKey: (c: string) => void
  onDelete: () => void
  onEnter?: () => void
  enter?: string
  marks?: Record<string, 0 | 1 | 2>
}) {
  const h = useRef({ onKey, onDelete, onEnter })
  h.current = { onKey, onDelete, onEnter }
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (/^[a-z]$/i.test(e.key)) h.current.onKey(e.key.toUpperCase())
      else if (e.key === 'Erase') h.current.onDelete()
      else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) h.current.onEnter?.()
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])
  const base = 'btn btn-quiet grid min-h-[2.9em] min-w-0 place-items-center text-[1.15em] font-medium'
  return (
    <div className="mx-auto grid w-full max-w-[46em] gap-[0.35em]" role="group" aria-label="Papan huruf">
      {ROWS.map((row, i) => (
        <div key={row} className="flex justify-center gap-[0.35em]">
          {i === 2 && onEnter && (
            <Press onPress={onEnter} className="btn btn-main grid min-h-[2.9em] min-w-0 flex-[1.9] place-items-center text-[1.15em] font-medium">
              {enter ?? 'Periksa'}
            </Press>
          )}
          {[...row].map((c) => (
            <Press
              key={c}
              onPress={() => onKey(c)}
              className={cn(
                base,
                'max-w-[4em] flex-1',
                marks[c] === 2 && 'btn-right',
                marks[c] === 1 && 'border-2 border-dashed border-ink bg-accent',
                marks[c] === 0 && 'bg-muted text-muted-foreground',
              )}
            >
              {c}
            </Press>
          ))}
          {i === 2 && (
            <Press onPress={onDelete} aria-label="Hapus huruf" className={cn(base, 'flex-[1.4]')}>
              <Icon name="erase" size="1.3em" />
            </Press>
          )}
        </div>
      ))}
    </div>
  )
}
