import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { Press } from '../press.tsx'
import { tone } from '../tone.ts'
import type { PlayProps } from '../types.ts'
import { Act, Bench, Slider } from '../ui.tsx'

const NOTES = [
  ['1', 'do', 261.63],
  ['2', 're', 293.66],
  ['3', 'mi', 329.63],
  ['4', 'fa', 349.23],
  ['5', 'sol', 392],
  ['6', 'la', 440],
  ['7', 'si', 493.88],
  ['1̇', 'do tinggi', 523.25],
] as const
const BEATS = 16
export default function Music({ setStatus, finish }: PlayProps) {
  const [grid, setGrid] = useState<Record<string, boolean>>({})
  const [bpm, setBpm] = useState(96)
  const [at, setAt] = useState<number | null>(null)
  const [hit, setHit] = useState<number | null>(null)
  const g = useRef(grid)
  g.current = grid
  const playing = at !== null
  useEffect(() => setStatus(`${bpm} ketuk per menit`), [bpm, setStatus])
  useEffect(() => {
    if (at === null) return
    NOTES.forEach(([, , hz], n) => {
      if (g.current[`${n},${at}`]) tone(hz, 0.35)
    })
    const t = setTimeout(() => setAt((at + 1) % BEATS), 30000 / bpm)
    return () => clearTimeout(t)
  }, [at, bpm])
  const press = (n: number) => {
    tone(NOTES[n]![2])
    setHit(n)
    setTimeout(() => setHit(null), 200)
  }
  return (
    <Bench
      board={
        <div className="grid h-full grid-rows-[minmax(0,1.4fr)_minmax(0,1fr)] gap-[1em] p-[1.2em]">
          <div
            className="grid min-h-0 gap-[0.2em]"
            style={{ gridTemplateColumns: `3.2em repeat(${BEATS}, minmax(0,1fr))` }}
            role="group"
            aria-label="Papan nada"
          >
            {[...NOTES]
              .map((_, k) => NOTES.length - 1 - k)
              .flatMap((n) => [
                <span key={`l${n}`} className="grid min-h-0 place-items-center font-medium">
                  {NOTES[n]![0]}
                </span>,
                ...Array.from({ length: BEATS }, (_, b) => {
                  const k = `${n},${b}`
                  return (
                    <Press
                      key={k}
                      aria-pressed={!!grid[k]}
                      aria-label={`${NOTES[n]![1]} ketukan ${b + 1}`}
                      onPress={() => {
                        setGrid({ ...grid, [k]: !grid[k] })
                        if (!grid[k]) tone(NOTES[n]![2], 0.25)
                      }}
                      className={cn(
                        'min-h-0 min-w-0',
                        grid[k] ? 'bg-ink' : b % 4 === 0 ? 'bg-line' : 'bg-muted',
                        at === b && (grid[k] ? 'outline-3 outline-team-2' : 'bg-line-strong'),
                      )}
                    />
                  )
                }),
              ])}
          </div>
          <div className="grid grid-cols-8 gap-[0.4em]" role="group" aria-label="Bilah nada">
            {NOTES.map(([a, name], n) => (
              <button
                key={a}
                type="button"
                onPointerDown={() => press(n)}
                onKeyDown={(e) => e.key === 'Enter' && press(n)}
                className={cn('flex flex-col items-center justify-end border-2 border-ink pb-[0.6em]', hit === n ? 'bg-ink text-on-ink' : 'bg-surface')}
                style={{ marginBottom: `${n * 0.5}em` }}
              >
                <b className="text-[1.8em] font-semibold">{a}</b>
                <span className="t-small max-sm:hidden">{name}</span>
              </button>
            ))}
          </div>
        </div>
      }
    >
      <p className="text-[1.3em] leading-snug">Sentuh bilah untuk mencoba nada. Isi kotak di atas untuk menyusun lagu 16 ketukan.</p>
      <Slider label="Tempo" value={bpm} min={60} max={160} step={4} onChange={setBpm} />
      <Act onPress={() => setAt(playing ? null : 0)} disabled={!playing && !Object.values(grid).some(Boolean)}>
        {playing ? 'Berhenti' : 'Mainkan susunan'}
      </Act>
      <Act
        quiet
        onPress={() => {
          setAt(null)
          setGrid({})
        }}
      >
        Kosongkan
      </Act>
      <Act
        quiet
        onPress={() => {
          setAt(null)
          finish({ summary: `${Object.values(grid).filter(Boolean).length} nada disusun.` })
        }}
      >
        Selesai
      </Act>
      <p className="text-muted-foreground">Tanpa pengeras suara, ikuti kotak yang menyala sambil bertepuk tangan.</p>
    </Bench>
  )
}
