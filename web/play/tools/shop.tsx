import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useAfter } from '../hooks.ts'
import type { PictureName } from '../pictures.tsx'
import { Picture } from '../pictures.tsx'
import { MotionPress } from '../press.tsx'
import type { PlayProps } from '../types.ts'
import { Act, Bench } from '../ui.tsx'

const GOODS: [string, PictureName, number][] = [
  ['Pensil', 'pencil', 3000],
  ['Buku tulis', 'notebook', 5000],
  ['Pisang', 'banana', 2000],
  ['Roti', 'bread', 7000],
  ['Telur', 'egg', 2500],
  ['Susu kotak', 'milk', 6000],
  ['Jeruk', 'orange', 3500],
  ['Sabun', 'soap', 4500],
]
const MONEY = [500, 1000, 2000, 5000, 10000, 20000]
const TINT: Record<number, string> = { 500: '#6f6f6f', 1000: '#4d7c0f', 2000: '#6b7280', 5000: '#a16207', 10000: '#6929c4', 20000: '#198038' }
const rp = (n: number) => `Rp${n.toLocaleString('id-ID')}`
const TOTAL = 5
const basket = (k: number) => [...GOODS].sort(() => Math.random() - 0.5).slice(0, k < 1 ? 1 : k < 3 ? 2 : 3)
export default function Shop({ setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [n, setN] = useState(0)
  const [items, setItems] = useState(() => basket(0))
  const [paid, setPaid] = useState<number[]>([])
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  // Later customers pay too much, so the class gives change instead.
  const change = n >= 3
  const sum = items.reduce((s, i) => s + i[2], 0)
  const given = Math.ceil(sum / 10000) * 10000 + (sum % 10000 === 0 ? 10000 : 0)
  const goal = change ? given - sum : sum
  const have = paid.reduce((a, b) => a + b, 0)
  useEffect(() => setStatus(`Pembeli ${n + 1} dari ${TOTAL}`), [n, setStatus])
  const check = () => {
    if (have !== goal) return setMsg({ ok: false, t: have < goal ? `Masih kurang ${rp(goal - have)}.` : `Kelebihan ${rp(have - goal)}.` })
    setMsg({ ok: true, t: change ? `Kembaliannya tepat: ${rp(given)} dikurangi ${rp(sum)}.` : 'Uangnya pas.' })
    after(() => {
      if (n + 1 === TOTAL) finish({ summary: `${TOTAL} pembeli dilayani dengan uang yang tepat.` })
      else {
        setN(n + 1)
        setItems(basket(n + 1))
        setPaid([])
        setMsg(null)
      }
    }, 1500)
  }
  return (
    <Bench
      board={
        <div className="flex h-full flex-col justify-center gap-[1em] p-[1.5em]">
          <ul className="flex justify-center gap-[1.5em]">
            {items.map(([name, picture, p]) => (
              <motion.li key={name} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="grid justify-items-center gap-[0.2em]">
                <Picture name={picture} className="size-[4.5em]" />
                <b className="font-medium">{name}</b>
                <span className="tnum bg-ink px-[0.6em] py-[0.2em] text-on-ink">{rp(p)}</span>
              </motion.li>
            ))}
          </ul>
          {change && <p className="text-center text-[1.3em]">Pembeli membayar dengan {rp(given)}.</p>}
          <div className="min-h-[8em] border-2 border-dashed border-line-strong p-[0.8em]">
            <p className="text-muted-foreground">{change ? 'Kembalian' : 'Uang di meja'}. Sentuh uang untuk mengambilnya lagi.</p>
            <div className="mt-[0.5em] flex flex-wrap gap-[0.4em]">
              {paid.map((v, i) => (
                <MotionPress
                  key={i}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  aria-label={`Ambil ${rp(v)}`}
                  onPress={() => {
                    setPaid(paid.filter((_, k) => k !== i))
                    setMsg(null)
                  }}
                  className="tnum min-h-[2.8em] px-[0.9em] font-semibold text-white"
                  style={{ background: TINT[v] }}
                >
                  {rp(v)}
                </MotionPress>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <p className="text-[1.4em] leading-snug">{change ? 'Berapa kembaliannya? Letakkan uangnya di meja.' : 'Bayar belanjaan ini dengan uang pas.'}</p>
      <div className="grid grid-cols-2 gap-[0.5em]">
        {MONEY.map((v) => (
          <MotionPress
            whileTap={{ scale: 0.95 }}
            key={v}
            disabled={paid.length > 23}
            onPress={() => {
              setPaid([...paid, v])
              setMsg(null)
            }}
            className="tnum min-h-[3.2em] text-[1.15em] font-semibold text-white"
            style={{ background: TINT[v] }}
          >
            {rp(v)}
          </MotionPress>
        ))}
      </div>
      <Act onPress={check} disabled={!paid.length || msg?.ok}>
        Periksa
      </Act>
      <p role="status" className={msg && !msg.ok ? 'text-error' : 'font-medium'}>
        {msg?.t}
      </p>
    </Bench>
  )
}
