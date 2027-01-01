import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useAfter } from '../hooks.ts'
import type { PlayProps } from '../types.ts'
import { Act, Bench } from '../ui.tsx'

const TOTAL = 5
interface Eq {
  a: number
  b: number
  c: number
  d: number
  x: number
}
/** ax + b = cx + d, always with a whole positive x. */
export const makeEq = (k: number, r = Math.random): Eq => {
  const x = 2 + Math.floor(r() * 5),
    c = k > 2 ? 1 : 0,
    a = c + (k === 0 ? 1 : 2 + Math.floor(r() * 2)),
    b = 1 + Math.floor(r() * 5)
  return { a, b, c, d: (a - c) * x + b, x }
}
export default function Balance({ setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [n, setN] = useState(0)
  const [e, setE] = useState(() => makeEq(0))
  const [s, setS] = useState(e)
  const [log, setLog] = useState<string[]>([])
  useEffect(() => setStatus(`Persamaan ${n + 1} dari ${TOTAL}`), [n, setStatus])
  const show = (q: Pick<Eq, 'a' | 'b' | 'c' | 'd'>) => {
    const side = (k: number, v: number) => [k ? `${k === 1 ? '' : k}x` : '', v ? `${v}` : ''].filter(Boolean).join(' + ') || '0'
    return `${side(q.a, q.b)} = ${side(q.c, q.d)}`
  }
  const solved = s.a === 1 && s.b === 0 && s.c === 0
  const act = (next: Eq, words: string) => {
    setLog([...log, `${words}: ${show(next)}`])
    setS(next)
    if (next.a === 1 && next.b === 0 && next.c === 0)
      after(() => {
        if (n + 1 === TOTAL) return finish({ summary: `${TOTAL} persamaan selesai tanpa membuat timbangan miring.` })
        const q = makeEq(n + 1)
        setN(n + 1)
        setE(q)
        setS(q)
        setLog([])
      }, 2400)
  }
  const unit = Math.min(s.b, s.d),
    div = s.b === 0 && s.c === 0 && s.a > 1 && s.d % s.a === 0
  const pan = (k: number, v: number, cx: number) => (
    <g transform={`translate(${cx} 0)`}>
      <path d="M-34 100 0 48 34 100" fill="none" stroke="#8d8d8d" strokeWidth="1.2" />
      <path d="M-38 100h76q-6 14-38 14t-38-14z" fill="#161616" />
      {Array.from({ length: k }, (_, i) => (
        <motion.g key={`x${i}`} initial={{ scale: 0 }} animate={{ scale: 1 }}>
          <rect x={-34 + i * 15} y="86" width="13" height="13" rx="1.5" fill="#0f62fe" />
          <text x={-27.5 + i * 15} y="95.5" fontSize="8" fill="#fff" textAnchor="middle">
            x
          </text>
        </motion.g>
      ))}
      {Array.from({ length: v }, (_, i) => (
        <motion.circle
          key={`u${i}`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          cx={-29 + (i % 7) * 9.5}
          cy={(k ? 80 : 95) - Math.floor(i / 7) * 9.5}
          r="4.3"
          fill="#ba4e00"
        />
      ))}
    </g>
  )
  return (
    <Bench
      board={
        <svg viewBox="0 0 200 135" className="size-full" role="img" aria-label={show(s)}>
          <path d="M100 46v76M76 122h48" stroke="#161616" strokeWidth="4" strokeLinecap="round" />
          <path d="M48 48h104" stroke="#161616" strokeWidth="4" strokeLinecap="round" />
          <circle cx="100" cy="46" r="5" fill="#161616" />
          {pan(s.a, s.b, 48)}
          {pan(s.c, s.d, 152)}
          <text x="100" y="24" textAnchor="middle" fontSize="15" fontWeight="600">
            {show(s)}
          </text>
        </svg>
      }
    >
      <p className="text-[1.3em] leading-snug">Sisakan satu kotak x di piring kiri. Lakukan hal yang sama di kedua piring.</p>
      {solved ? (
        <p role="status" className="text-[2.4em]">
          x = {s.d}
        </p>
      ) : (
        <div className="grid gap-[0.6em]">
          <Act quiet disabled={!unit} onPress={() => act({ ...s, b: s.b - 1, d: s.d - 1 }, 'Kurangi 1')}>
            Ambil 1 bola dari kedua sisi
          </Act>
          <Act quiet disabled={unit < 2} onPress={() => act({ ...s, b: s.b - unit, d: s.d - unit }, `Kurangi ${unit}`)}>
            Ambil {unit || ''} bola sekaligus
          </Act>
          <Act quiet disabled={!s.c} onPress={() => act({ ...s, a: s.a - 1, c: s.c - 1 }, 'Kurangi x')}>
            Ambil 1 kotak x dari kedua sisi
          </Act>
          <Act quiet disabled={!div} onPress={() => act({ ...s, a: 1, d: s.d / s.a }, `Bagi ${s.a}`)}>
            Bagi rata kedua sisi
          </Act>
        </div>
      )}
      <ol className="text-[1.1em]">
        <li>{show(e)}</li>
        {log.slice(-5).map((l, i) => (
          <li key={i} className="border-t border-line py-[0.2em]">
            {l}
          </li>
        ))}
      </ol>
      {solved && (
        <p className="text-muted-foreground">
          Periksa: ganti x dengan {e.x}, kedua sisi menjadi {e.a * e.x + e.b}.
        </p>
      )}
    </Bench>
  )
}
