import { useEffect, useRef, useState } from 'react'
import { useAfter } from '../hooks.ts'
import type { PictureName } from '../pictures.tsx'
import { Picture } from '../pictures.tsx'
import { MotionPress } from '../press.tsx'
import type { PlayProps } from '../types.ts'

const SETS: [PictureName, PictureName, string][] = [
  ['dog', 'cat', 'kucing di antara anjing'],
  ['apple', 'tomato', 'tomat di antara apel'],
  ['sun', 'moon', 'bulan di antara matahari'],
  ['turtle', 'crocodile', 'buaya di antara kura-kura'],
  ['car', 'taxi', 'taksi di antara mobil'],
  ['bee', 'ladybug', 'kepik di antara lebah'],
  ['orange', 'mango', 'mangga di antara jeruk'],
  ['duck', 'rooster', 'ayam di antara bebek'],
  ['face-happy', 'face-surprised', 'wajah terkejut di antara wajah senang'],
  ['sunflower', 'daisy', 'bunga putih di antara bunga matahari'],
]
const SIZES = [2, 3, 3, 4, 4, 5, 5, 6, 6, 7]
export default function OddOne({ setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [order] = useState(() => [...SETS].sort(() => Math.random() - 0.5))
  const [n, setN] = useState(0)
  const make = (k: number) => Math.floor(Math.random() * SIZES[k]! ** 2)
  const [odd, setOdd] = useState(() => make(0))
  const [bad, setBad] = useState<number | null>(null)
  const [won, setWon] = useState(false)
  const slips = useRef(0)
  const s = SIZES[n]!,
    [a, b, why] = order[n]!
  useEffect(() => setStatus(`Papan ${n + 1} dari ${SIZES.length}`), [n, setStatus])
  const tap = (i: number) => {
    if (won) return
    if (i !== odd) {
      slips.current++
      setBad(i)
      return after(() => setBad(null), 500)
    }
    setWon(true)
    after(() => {
      if (n + 1 === SIZES.length)
        finish({ summary: slips.current ? `Selesai dengan ${slips.current} kali salah sentuh.` : 'Semua ditemukan tanpa salah sentuh.' })
      else {
        setN(n + 1)
        setOdd(make(n + 1))
        setWon(false)
      }
    }, 1600)
  }
  return (
    <div className="flex h-full min-h-0 flex-col items-center gap-[0.8em] p-[1em]">
      <p role="status" className="text-[1.5em]">
        {won ? `Ketemu: ${why}.` : 'Sentuh satu gambar yang berbeda.'}
      </p>
      <div className="grid aspect-square min-h-0 max-w-full flex-1" style={{ gridTemplateColumns: `repeat(${s}, 1fr)` }} role="group" aria-label="Gambar">
        {Array.from({ length: s * s }, (_, i) => (
          <MotionPress
            key={`${n}-${i}`}
            onPress={() => tap(i)}
            animate={won && i === odd ? { scale: 1.25 } : bad === i ? { rotate: [0, -15, 15, 0] } : { scale: 1 }}
            className="grid min-h-0 min-w-0 place-items-center"
            style={{ opacity: won && i !== odd ? 0.25 : 1 }}
            aria-label={i === odd ? 'gambar berbeda' : 'gambar'}
          >
            <Picture name={i === odd ? b : a} className="size-[78%]" />
          </MotionPress>
        ))}
      </div>
    </div>
  )
}
