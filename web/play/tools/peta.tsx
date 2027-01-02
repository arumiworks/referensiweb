import { useEffect, useMemo, useRef, useState } from 'react'
import { asksOf, hitRadius, PETA, PETA_SOURCE, PROVINCES, type Province, provinceAt } from '../../../shared/peta-nusantara.ts'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { usePress } from '../press.tsx'
import { svgPoint } from '../svg.ts'
import type { PlayProps } from '../types.ts'
import { Bench } from '../ui.tsx'

const FILL = ['#7AC74F', '#2BB3A3', '#F2C14E', '#4AA8FF', '#FF8A65']
const TOTAL = 8

export default function Peta({ setStatus, finish }: PlayProps) {
  const after = useAfter()
  const svg = useRef<SVGSVGElement>(null)
  const paths = useRef(new Map<string, SVGPathElement>())
  const [asks] = useState(() => asksOf())
  const [n, setN] = useState(0)
  const [found, setFound] = useState<string[]>([])
  const [mark, setMark] = useState<{ id: string; ok: boolean } | null>(null)
  const goal = asks[n]
  const byId = useMemo(() => new Map(PROVINCES.map((p) => [p.id, p])), [])
  useEffect(() => setStatus(`Provinsi ${Math.min(n + 1, TOTAL)} dari ${TOTAL}`), [n, setStatus])

  const tap = (p: Province) => {
    if (!goal || mark) return
    const ok = p.id === goal.id
    setMark({ id: p.id, ok })
    if (!ok) {
      after(() => setMark(null), 1600)
      return
    }
    const next = [...found, p.id]
    setFound(next)
    after(() => {
      setMark(null)
      if (n + 1 === TOTAL) finish({ summary: `${TOTAL} provinsi ditemukan di peta.` })
      else setN(n + 1)
    }, 900)
  }

  const at = useRef({ x: 0, y: 0 })
  const press = usePress(() => {
    const hit = provinceAt(at.current.x, at.current.y, (p) => paths.current.get(p.id)?.isPointInFill(new DOMPoint(at.current.x, at.current.y)) ?? false)
    if (hit) tap(hit)
  })
  const [x, y, w, h] = PETA.viewBox

  return (
    <Bench
      board={
        <div
          className="size-full"
          {...press}
          onPointerUp={(e) => {
            at.current = svgPoint(e, svg.current)
            press.onPointerUp(e)
          }}
        >
          <svg ref={svg} viewBox={`${x} ${y} ${w} ${h}`} className="size-full bg-[#cfe8ff]" role="group" aria-label="Peta provinsi Indonesia">
            {PROVINCES.map((p, i) => {
              const on = found.includes(p.id) || mark?.id === p.id
              const fill = mark?.id === p.id ? (mark.ok ? '#1b7f3b' : '#c62f3b') : found.includes(p.id) ? '#1f63d6' : FILL[i % FILL.length]
              return (
                <path
                  key={p.id}
                  ref={(el) => {
                    if (el) paths.current.set(p.id, el)
                    else paths.current.delete(p.id)
                  }}
                  d={p.d}
                  fill={fill}
                  stroke="#fff7ea"
                  strokeWidth={on ? 1.6 : 0.8}
                  fillRule="evenodd"
                  tabIndex={0}
                  role="button"
                  aria-label={p.name}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      tap(p)
                    }
                  }}
                />
              )
            })}
            {PROVINCES.filter((p) => hitRadius(p) > 0).map((p) => {
              const on = found.includes(p.id) || mark?.id === p.id
              return (
                <circle
                  key={`hit-${p.id}`}
                  cx={p.cx}
                  cy={p.cy}
                  r={hitRadius(p)}
                  fill={found.includes(p.id) ? '#1f63d655' : 'transparent'}
                  stroke="#2b1d1a"
                  strokeWidth="1.2"
                  strokeDasharray="3 2"
                  pointerEvents="none"
                  opacity={on ? 1 : 0.85}
                />
              )
            })}
          </svg>
        </div>
      }
    >
      <p className="t-question">{goal ? `Sentuh ${goal.name}` : 'Semua provinsi sudah ditemukan.'}</p>
      <p role="status" className={cn('min-h-[2.4em] text-[1.15em] font-medium')}>
        {mark ? (mark.ok ? `Tepat. Itu ${byId.get(mark.id)?.name}.` : `Itu ${byId.get(mark.id)?.name}. Cari ${goal?.name}.`) : 'Sentuh provinsi yang disebut.'}
      </p>
      <p className="text-[0.95em] text-muted-foreground">{PETA_SOURCE}</p>
    </Bench>
  )
}
