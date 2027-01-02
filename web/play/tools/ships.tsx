import { useEffect, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { Tap } from '../press.tsx'
import type { PlayProps } from '../types.ts'
import { Act, Bench, Slider } from '../ui.tsx'

const LENGTHS = [4, 3, 2]
export function place(r = Math.random): string[][] {
  const taken = new Set<string>()
  return LENGTHS.map((l) => {
    for (;;) {
      const h = r() < 0.5,
        x = Math.floor(r() * (h ? 12 - l : 11)) - 5,
        y = Math.floor(r() * (h ? 11 : 12 - l)) - 5
      const c = Array.from({ length: l }, (_, i) => `${x + (h ? i : 0)},${y + (h ? 0 : i)}`)
      if (c.some((k) => taken.has(k))) continue
      c.forEach((k) => {
        const [a, b] = k.split(',').map(Number) as [number, number]
        for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) taken.add(`${a + i},${b + j}`)
      })
      return c
    }
  })
}
export const quadrant = (x: number, y: number) => (x === 0 || y === 0 ? 'di sumbu' : `kuadran ${x > 0 ? (y > 0 ? 'I' : 'IV') : y > 0 ? 'II' : 'III'}`)
const n = (v: number) => String(v).replace('-', '−')
export default function Ships({ setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [ships] = useState(() => place())
  const [shots, setShots] = useState<string[]>([])
  const [x, setX] = useState(0),
    [y, setY] = useState(0)
  const all = ships.flat(),
    hits = shots.filter((s) => all.includes(s)),
    sunk = ships.filter((s) => s.every((c) => shots.includes(c))).length
  useEffect(() => setStatus(`${sunk} dari ${ships.length} kapal ditemukan`), [sunk, ships, setStatus])
  const near = (k: string) => {
    const [a, b] = k.split(',').map(Number) as [number, number]
    return Math.min(
      ...all
        .filter((c) => !shots.includes(c))
        .map((c) => {
          const [p, q] = c.split(',').map(Number) as [number, number]
          return Math.abs(p - a) + Math.abs(q - b)
        }),
    )
  }
  const fire = () => {
    const k = `${x},${y}`
    if (shots.includes(k)) return
    const s = [...shots, k]
    setShots(s)
    if (all.every((c) => s.includes(c))) after(() => finish({ summary: `Tiga kapal ditemukan dengan ${s.length} titik.` }), 1000)
  }
  const last = shots.at(-1)
  return (
    <Bench
      board={
        <svg viewBox="-5.9 -5.9 11.8 11.8" className="size-full" role="group" aria-label="Bidang koordinat">
          {Array.from({ length: 11 }, (_, i) => i - 5).map((i) => (
            <g key={i}>
              <path d={`M${i}-5.4V5.4M-5.4 ${i}H5.4`} stroke={i === 0 ? '#161616' : '#c6c6c6'} strokeWidth={i === 0 ? 0.06 : 0.025} />
              {i !== 0 && (
                <>
                  <text x={i} y="0.38" fontSize="0.3" textAnchor="middle" fill="#525252">
                    {n(i)}
                  </text>
                  <text x="-0.16" y={-i + 0.1} fontSize="0.3" textAnchor="end" fill="#525252">
                    {n(i)}
                  </text>
                </>
              )}
            </g>
          ))}
          <text x="5.6" y="-0.15" fontSize="0.4">
            x
          </text>
          <text x="0.15" y="-5.45" fontSize="0.4">
            y
          </text>
          {Array.from({ length: 121 }, (_, i) => {
            const a = (i % 11) - 5,
              b = Math.floor(i / 11) - 5
            return (
              <Tap
                as="circle"
                key={i}
                cx={a}
                cy={-b}
                r="0.42"
                fill="transparent"
                onPress={() => {
                  setX(a)
                  setY(b)
                }}
                style={{ cursor: 'pointer' }}
              />
            )
          })}
          {ships
            .filter((s) => s.every((c) => shots.includes(c)))
            .map((s) => {
              const [a, b] = s[0]!.split(',').map(Number) as [number, number],
                [c, d] = s.at(-1)!.split(',').map(Number) as [number, number]
              return <line key={s[0]} x1={a} y1={-b} x2={c} y2={-d} stroke="#0f62fe" strokeWidth="0.7" strokeLinecap="round" opacity="0.35" />
            })}
          {shots.map((s) => {
            const [a, b] = s.split(',').map(Number) as [number, number],
              h = all.includes(s)
            return h ? (
              <path key={s} d={`M${a - 0.2} ${-b - 0.2}l0.4 0.4m0-0.4l-0.4 0.4`} stroke="#161616" strokeWidth="0.13" strokeLinecap="round" />
            ) : (
              <circle key={s} cx={a} cy={-b} r="0.13" fill="#fff" stroke="#8d8d8d" strokeWidth="0.06" />
            )
          })}
          <g pointerEvents="none">
            <path d={`M${x} 0V${-y}H0`} fill="none" stroke="#ba4e00" strokeWidth="0.06" strokeDasharray="0.15 0.1" />
            <circle cx={x} cy={-y} r="0.3" fill="none" stroke="#ba4e00" strokeWidth="0.09" />
          </g>
        </svg>
      }
    >
      <p className="text-[1.2em] leading-snug">Tiga kapal bersembunyi dengan panjang 4, 3, dan 2 titik. Sebutkan koordinatnya dulu, baru kirim radar.</p>
      <Slider label="Nilai x" value={x} min={-5} max={5} onChange={setX} format={n} />
      <Slider label="Nilai y" value={y} min={-5} max={5} onChange={setY} format={n} />
      <p className="tnum text-[1.8em]">
        ({n(x)}, {n(y)}) <span className="text-[0.6em] text-muted-foreground">{quadrant(x, y)}</span>
      </p>
      <Act onPress={fire} disabled={shots.includes(`${x},${y}`)}>
        Kirim radar
      </Act>
      <p role="status" className={cn('font-medium')}>
        {last
          ? all.includes(last)
            ? 'Kena bagian kapal.'
            : `Kosong. Bagian kapal terdekat berjarak ${near(last)} langkah mendatar dan tegak.`
          : `${hits.length} titik kena`}
      </p>
    </Bench>
  )
}
