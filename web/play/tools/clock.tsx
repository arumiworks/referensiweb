import { useEffect, useRef, useState } from 'react'
import { ClockFace } from '../figure.tsx'
import { useAfter } from '../hooks.ts'
import { svgPoint } from '../svg.ts'
import type { PlayProps } from '../types.ts'
import { Act, Bench, Slider } from '../ui.tsx'

export const timeWords = (h: number, m: number) => {
  const n = ['dua belas', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas']
  const now = n[h % 12]!,
    next = n[(h + 1) % 12]!
  return m === 0
    ? `pukul ${now} tepat`
    : m === 15
      ? `pukul ${now} lewat seperempat`
      : m === 30
        ? `pukul setengah ${next}`
        : m === 45
          ? `pukul ${next} kurang seperempat`
          : m < 30
            ? `pukul ${now} lewat ${m} menit`
            : `pukul ${next} kurang ${60 - m} menit`
}
const TOTAL = 6
export default function Clock({ setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [t, setT] = useState(600)
  const ask = (k: number) => {
    const m = [0, 30, 15, 45][Math.min(3, k)] ?? 0
    return (1 + Math.floor(Math.random() * 12)) * 60 + (k > 3 ? 5 * Math.floor(Math.random() * 12) : m)
  }
  const [n, setN] = useState(0)
  const [goal, setGoal] = useState(() => ask(0))
  const [msg, setMsg] = useState<'ok' | 'no' | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const drag = useRef(false)
  useEffect(() => setStatus(`Waktu ${n + 1} dari ${TOTAL}`), [n, setStatus])
  const h = Math.floor(t / 60) % 12,
    m = t % 60,
    gh = Math.floor(goal / 60) % 12,
    gm = goal % 60
  const turn = (e: React.PointerEvent) => {
    if (!drag.current) return
    const p = svgPoint(e, svg.current)
    const want = (Math.round((((Math.atan2(p.x, -p.y) * 180) / Math.PI + 360) % 360) / 30) * 5) % 60
    let d = want - m
    if (d > 30) d -= 60
    if (d < -30) d += 60
    setT((t + d + 720) % 720)
    setMsg(null)
  }
  const check = () => {
    if (h === gh && m === gm) {
      setMsg('ok')
      after(() => {
        if (n + 1 === TOTAL) finish({ summary: `${TOTAL} waktu ditunjukkan dengan tepat.` })
        else {
          setN(n + 1)
          setGoal(ask(n + 1))
          setMsg(null)
        }
      }, 1300)
    } else setMsg('no')
  }
  return (
    <Bench
      board={
        <div className="absolute inset-[4%]">
          <svg
            ref={svg}
            viewBox="-52 -52 104 104"
            className="absolute inset-0 size-full touch-none"
            aria-hidden="true"
            onPointerDown={(e) => {
              drag.current = true
              e.currentTarget.setPointerCapture(e.pointerId)
              turn(e)
            }}
            onPointerMove={turn}
            onPointerUp={() => {
              drag.current = false
            }}
          >
            <circle r="50" fill="transparent" />
          </svg>
          <ClockFace h={h} m={m} className="pointer-events-none size-full" />
        </div>
      }
    >
      <p className="text-muted-foreground">Tunjukkan</p>
      <p className="text-[2em] leading-tight">{timeWords(gh, gm)}</p>
      <Slider
        label="Jarum panjang"
        value={m}
        min={0}
        max={55}
        step={5}
        unit="menit"
        onChange={(v) => {
          setT(h * 60 + v)
          setMsg(null)
        }}
      />
      <Slider
        label="Jarum pendek"
        value={h || 12}
        min={1}
        max={12}
        unit=""
        onChange={(v) => {
          setT((v % 12) * 60 + m)
          setMsg(null)
        }}
      />
      <Act onPress={check} disabled={msg === 'ok'}>
        Periksa
      </Act>
      <p role="status" className={msg === 'no' ? 'text-error' : 'font-medium'}>
        {msg === 'ok' ? `Tepat, jarumnya menunjukkan ${timeWords(h, m)}.` : msg === 'no' ? `Jarummu menunjukkan ${timeWords(h, m)}. Geser lagi.` : ''}
      </p>
    </Bench>
  )
}
