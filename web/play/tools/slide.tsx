import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useAfter } from '../hooks.ts'
import { Tap } from '../press.tsx'
import type { PlayProps } from '../types.ts'
import { Act, Bench, Choice } from '../ui.tsx'

/** Shuffles by real moves, so the puzzle can always be solved. */
export function shuffled(size: number, moves = size * 45, r = Math.random) {
  let t = Array.from({ length: size * size }, (_, i) => i)
  let prev = -1
  for (let k = 0; k < moves; k++) {
    const e = t.indexOf(size * size - 1)
    const o = around(e, size).filter((x) => x !== prev)
    const p = o[Math.floor(r() * o.length)]!
    t = swap(t, e, p)
    prev = e
  }
  return t
}
export const around = (i: number, s: number) => [i % s > 0 ? i - 1 : -1, i % s < s - 1 ? i + 1 : -1, i - s, i + s].filter((x) => x >= 0 && x < s * s)
const swap = (t: number[], a: number, b: number) => t.map((v, i) => (i === a ? t[b]! : i === b ? t[a]! : v))
const Scene = () => (
  <>
    <rect width="100" height="100" fill="#d0e2ff" />
    <circle cx="74" cy="24" r="11" fill="#f1c21b" />
    <path d="M0 62 28 26 52 58 70 38 100 64V100H0z" fill="#198038" />
    <path d="m20 36 8-10 8 11-8 3z" fill="#fff" />
    <path d="M0 66q26-10 50 0t50 0V100H0z" fill="#84cc16" />
    <path d="M0 82q25-6 50 0t50 0v18H0z" fill="#0f62fe" />
    <rect x="22" y="56" width="22" height="15" fill="#fff" stroke="#161616" />
    <path d="M18 57 33 45l15 12z" fill="#ba4e00" />
    <rect x="30" y="62" width="6" height="9" fill="#161616" />
    <path d="M58 88h22l-4 6H62zM69 87V70l10 14z" fill="#fff" stroke="#161616" />
  </>
)
export default function Slide({ setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [size, setSize] = useState(3)
  const [t, setT] = useState(() => shuffled(3))
  const [moves, setMoves] = useState(0)
  const [look, setLook] = useState(false)
  useEffect(() => setStatus(`${moves} geseran`), [moves, setStatus])
  const blank = size * size - 1,
    e = t.indexOf(blank),
    done = t.every((v, i) => v === i),
    u = 100 / size
  const tap = (i: number) => {
    if (done || !around(e, size).includes(i)) return
    const x = swap(t, e, i)
    setT(x)
    setMoves(moves + 1)
    if (x.every((v, k) => v === k)) after(() => finish({ summary: `Gambar utuh dalam ${moves + 1} geseran.` }), 1300)
  }
  return (
    <Bench
      board={
        <svg viewBox="-3 -3 106 106" className="size-full" role="group" aria-label="Papan geser">
          <rect x="-2" y="-2" width="104" height="104" rx="2" fill="#161616" />
          {t.map(
            (v, i) =>
              (v !== blank || done) && (
                <Tap as="g" key={v} onPress={() => tap(i)}>
                  <motion.g
                    role="button"
                    aria-label={`Keping ${v + 1}`}
                    tabIndex={0}
                    onKeyDown={(k) => k.key === 'Enter' && tap(i)}
                    initial={false}
                    animate={{ x: (i % size) * u, y: Math.floor(i / size) * u }}
                    transition={{ duration: 0.16 }}
                    style={{ cursor: 'pointer' }}
                  >
                    <svg width={u - (done ? 0 : 0.6)} height={u - (done ? 0 : 0.6)} viewBox={`${(v % size) * u} ${Math.floor(v / size) * u} ${u} ${u}`}>
                      <Scene />
                    </svg>
                    {!done && (
                      <text x="3" y="9" fontSize="7" fontWeight="600" stroke="#fff" strokeWidth="1.6" paintOrder="stroke">
                        {v + 1}
                      </text>
                    )}
                  </motion.g>
                </Tap>
              ),
          )}
          {look && (
            <Tap as="g" onPress={() => setLook(false)}>
              <Scene />
            </Tap>
          )}
        </svg>
      }
    >
      <p className="text-[1.3em] leading-snug">Sentuh keping di sebelah kotak kosong untuk menggesernya.</p>
      <Choice
        label="Ukuran papan"
        value={size}
        options={[
          [2, '2 × 2'],
          [3, '3 × 3'],
          [4, '4 × 4'],
        ]}
        onChange={(s) => {
          setSize(s)
          setT(shuffled(s))
          setMoves(0)
        }}
      />
      <Act quiet onPress={() => setLook(!look)}>
        {look ? 'Tutup contoh' : 'Lihat gambar utuh'}
      </Act>
      <Act
        quiet
        onPress={() => {
          setT(shuffled(size))
          setMoves(0)
        }}
      >
        Acak lagi
      </Act>
    </Bench>
  )
}
