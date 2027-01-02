import type { ReactNode } from 'react'
import { useId } from 'react'
import { cn } from '../lib/cn.ts'
import { Press } from './press.tsx'

/** Big touch slider. Every lab uses it, so all labs feel the same. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  format,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (v: number) => void
  format?: (v: number) => string
}) {
  const id = useId()
  const text = format ? format(value) : `${value.toLocaleString('id-ID', { maximumFractionDigits: 2 })}${unit === '°' ? unit : unit && ` ${unit}`}`
  const nudge = (d: number) => onChange(Math.min(max, Math.max(min, Math.round((value + d * step) * 1000) / 1000)))
  return (
    <div>
      <div className="flex items-baseline justify-between gap-[1em]">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <output htmlFor={id} className="tnum text-[1.15em] font-semibold">
          {text}
        </output>
      </div>
      <div className="mt-[0.2em] flex items-center gap-[0.5em]">
        <Press
          aria-label={`Kurangi ${label}`}
          onPress={() => nudge(-1)}
          className="btn btn-quiet grid size-[2.7em] shrink-0 place-items-center text-[1.1em] font-semibold"
        >
          −
        </Press>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-valuetext={text}
          className="play-range min-w-0 flex-1"
        />
        <Press
          aria-label={`Tambah ${label}`}
          onPress={() => nudge(1)}
          className="btn btn-quiet grid size-[2.7em] shrink-0 place-items-center text-[1.1em] font-semibold"
        >
          +
        </Press>
      </div>
    </div>
  )
}
export function Choice<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly (readonly [T, ReactNode])[]
  onChange: (v: T) => void
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-[0.3em] font-medium">{label}</p>
      <div className="flex flex-wrap gap-[0.4em]">
        {options.map(([v, n]) => (
          <Press
            key={v}
            aria-pressed={value === v}
            onPress={() => onChange(v)}
            className={cn('btn min-h-[2.8em] px-[0.9em] font-medium', value === v ? 'btn-main' : 'btn-quiet')}
          >
            {n}
          </Press>
        ))}
      </div>
    </div>
  )
}
/** The board's button: paper look, sized in em. `wide` stretches it across the start screen. */
export const Act = ({
  children,
  onPress,
  disabled,
  quiet,
  wide,
}: {
  children: ReactNode
  onPress: () => void
  disabled?: boolean
  quiet?: boolean
  wide?: boolean
}) => (
  <Press
    onPress={onPress}
    disabled={disabled}
    className={cn(
      'btn t-answer min-h-[2.8em] shrink-0 px-[1.2em] disabled:opacity-45',
      wide && 'flex min-h-[3.4em] w-full items-center justify-center gap-[0.5em]',
      quiet ? 'btn-quiet' : 'btn-main',
    )}
  >
    {children}
  </Press>
)
export const Fact = ({ name, value }: { name: string; value: ReactNode }) => (
  <div className="flex items-baseline justify-between gap-[1em] border-b border-line py-[0.35em]">
    <dt className="text-muted-foreground">{name}</dt>
    <dd className="tnum text-right text-[1.15em] font-semibold">{value}</dd>
  </div>
)

/** Board on the left, controls on the right (below on a narrow screen). */
export function Bench({ board, children }: { board: ReactNode; children: ReactNode }) {
  return (
    <div className="grid h-full min-h-0 grid-rows-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.7fr)_minmax(18em,1fr)] lg:grid-rows-1">
      <div className="relative m-[0.6em] min-h-0 min-w-0 overflow-hidden rounded-[1.1em] border-[0.45em] border-[#fff7ea] bg-card shadow-[0_0.25em_0_var(--color-border)]">
        {board}
      </div>
      <div className="flex min-h-0 flex-col gap-[0.8em] overflow-y-auto border-line bg-muted p-[1em] max-lg:border-t lg:border-l">{children}</div>
    </div>
  )
}
export const say = (n: number, d = 2) => n.toLocaleString('id-ID', { maximumFractionDigits: d, signDisplay: 'negative' }).replace('-', '−')
