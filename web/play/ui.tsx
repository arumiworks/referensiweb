import type { ReactNode } from 'react'
import { useId } from 'react'
import { cn } from '../lib/cn.ts'

/** Big touch slider. Every lab uses it, so all labs feel the same. */
export function Slider({ label, value, min, max, step = 1, unit = '', onChange, format }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void; format?: (v: number) => string }) {
  const id = useId()
  const text = format ? format(value) : `${value.toLocaleString('id-ID', { maximumFractionDigits: 2 })}${unit === '°' ? unit : unit && ` ${unit}`}`
  const nudge = (d: number) => onChange(Math.min(max, Math.max(min, Math.round((value + d * step) * 1000) / 1000)))
  return (
    <div>
      <div className="flex items-baseline justify-between gap-[1em]"><label htmlFor={id} className="font-medium">{label}</label><output htmlFor={id} className="tnum text-[1.15em] font-semibold">{text}</output></div>
      <div className="mt-[0.2em] flex items-center gap-[0.5em]">
        <button type="button" aria-label={`Kurangi ${label}`} onClick={() => nudge(-1)} className="grid size-[max(2.4em,44px)] shrink-0 place-items-center border border-line-strong text-[1.1em] font-semibold">−</button>
        <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-valuetext={text} className="h-[2.6em] min-w-0 flex-1 accent-action" />
        <button type="button" aria-label={`Tambah ${label}`} onClick={() => nudge(1)} className="grid size-[max(2.4em,44px)] shrink-0 place-items-center border border-line-strong text-[1.1em] font-semibold">+</button>
      </div>
    </div>
  )
}
export function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, ReactNode])[]; onChange: (v: T) => void }) {
  return <div role="group" aria-label={label}><p className="mb-[0.3em] font-medium">{label}</p><div className="flex flex-wrap gap-[0.4em]">{options.map(([v, n]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={cn('min-h-[max(2.8em,44px)] border px-[0.9em] font-medium', value === v ? 'border-ink bg-ink text-on-ink' : 'border-line-strong bg-surface')}>{n}</button>)}</div></div>
}
/** The board's button: Carbon's look, sized in em. `wide` puts the label left and the icon right, as Carbon does. */
export const Act = ({ children, onClick, disabled, quiet, wide }: { children: ReactNode; onClick: () => void; disabled?: boolean; quiet?: boolean; wide?: boolean }) =>
  <button type="button" onClick={onClick} disabled={disabled} className={cn('t-answer min-h-[max(2.8em,48px)] shrink-0 border-2 px-[1.2em] disabled:opacity-50', wide && 'flex min-h-[3.4em] items-center justify-between', quiet ? 'border-line-strong bg-surface' : 'border-action bg-action hover:bg-action-hover hover:border-action-hover text-white')}>{children}</button>
export const Fact = ({ name, value }: { name: string; value: ReactNode }) => <div className="flex items-baseline justify-between gap-[1em] border-b border-line py-[0.35em]"><dt className="text-muted-foreground">{name}</dt><dd className="tnum text-right text-[1.15em] font-semibold">{value}</dd></div>

/** Board on the left, controls on the right (below on a narrow screen). */
export function Bench({ board, children }: { board: ReactNode; children: ReactNode }) {
  return (
    <div className="grid h-full min-h-0 grid-rows-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.7fr)_minmax(18em,1fr)] lg:grid-rows-1">
      <div className="relative min-h-0 min-w-0 overflow-hidden bg-surface">{board}</div>
      <div className="flex min-h-0 flex-col gap-[0.8em] overflow-y-auto border-line bg-muted p-[1em] max-lg:border-t lg:border-l">{children}</div>
    </div>
  )
}
export const say = (n: number, d = 2) => n.toLocaleString('id-ID', { maximumFractionDigits: d, signDisplay: 'negative' }).replace('-', '−')
