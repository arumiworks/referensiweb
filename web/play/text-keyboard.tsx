import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/icon.tsx'
import { cn } from '../lib/cn.ts'
import { Press } from './press.tsx'

const LETTERS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const DIGITS = '1234567890'
const MARKS = ['?', '.', ',', '-', '+', '=', '/', '(', ')']

/** Letter, number and mark board for a teacher who types a question. A real keyboard works as well. */
export function TextKeyboard({ onKey, onDelete, onNext }: { onKey: (c: string) => void; onDelete: () => void; onNext?: () => void }) {
  const [shift, setShift] = useState(false)
  const h = useRef({ onKey, onDelete, onNext, shift })
  h.current = { onKey, onDelete, onNext, shift }
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Backspace') {
        e.preventDefault()
        h.current.onDelete()
      } else if (e.key === 'Enter') {
        e.preventDefault()
        h.current.onNext?.()
      } else if (e.key.length === 1) {
        e.preventDefault()
        h.current.onKey(e.key)
      }
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])
  const tap = (c: string) => {
    onKey(shift ? c.toUpperCase() : c)
    if (shift) setShift(false)
  }
  const base = 'btn btn-quiet grid h-full min-h-0 min-w-0 place-items-center px-[0.2em] text-[1.05em] font-medium'
  return (
    <div className="mx-auto grid h-full w-full max-w-[64em] grid-rows-5 gap-[0.28em]" role="group" aria-label="Papan ketik">
      <div className="flex justify-center gap-[0.28em]">
        {[...DIGITS].map((c) => (
          <Press key={c} onPress={() => onKey(c)} className={cn(base, 'flex-1')}>
            {c}
          </Press>
        ))}
      </div>
      {LETTERS.map((row, i) => (
        <div key={row} className="flex justify-center gap-[0.28em]">
          {i === 2 && (
            <Press onPress={() => setShift((s) => !s)} aria-pressed={shift} aria-label="Huruf besar" className={cn(base, 'flex-[1.4]', shift && 'btn-main')}>
              Aa
            </Press>
          )}
          {[...row].map((c) => (
            <Press key={c} onPress={() => tap(c)} className={cn(base, 'max-w-[3.4em] flex-1')}>
              {shift ? c.toUpperCase() : c}
            </Press>
          ))}
          {i === 2 && (
            <Press onPress={onDelete} aria-label="Hapus huruf" className={cn(base, 'flex-[1.4]')}>
              <Icon name="erase" size="1.2em" />
            </Press>
          )}
        </div>
      ))}
      <div className="flex justify-center gap-[0.28em]">
        {MARKS.map((c) => (
          <Press key={c} onPress={() => onKey(c)} className={cn(base, 'flex-1')}>
            {c}
          </Press>
        ))}
        <Press onPress={() => onKey(' ')} className={cn(base, 'flex-[3]')}>
          Spasi
        </Press>
        {onNext && (
          <Press onPress={onNext} className="btn btn-main grid h-full min-h-0 min-w-0 flex-[1.8] place-items-center text-[1.05em] font-medium">
            Lanjut
          </Press>
        )}
      </div>
    </div>
  )
}
