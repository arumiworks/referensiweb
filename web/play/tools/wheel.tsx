import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { useMotion } from '../../lib/motion.tsx'
import { useAfter } from '../hooks.ts'
import type { PlayProps } from '../types.ts'
import { Act, Bench, Choice, Slider } from '../ui.tsx'

const TINT = ['#161616', '#ffffff', '#525252', '#e0e0e0']
type Kind = 'angka' | 'huruf' | 'kelompok' | 'sendiri'
export default function Wheel({ ifp, setStatus, finish }: PlayProps) {
  const after = useAfter()
  const { still } = useMotion()
  const young = ifp.grades.every((g) => g < 2)
  const [kind, setKind] = useState<Kind>('angka')
  const [max, setMax] = useState(young ? 10 : 32)
  const [own, setOwn] = useState('')
  const [turn, setTurn] = useState(0)
  const [spin, setSpin] = useState(false)
  const [out, setOut] = useState<string[]>([])
  const [keep, setKeep] = useState(true)
  const all =
    kind === 'angka'
      ? Array.from({ length: max }, (_, i) => String(i + 1))
      : kind === 'huruf'
        ? [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
        : kind === 'kelompok'
          ? Array.from({ length: Math.min(max, 12) }, (_, i) => `Kelompok ${i + 1}`)
          : own
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean)
              .slice(0, 48)
  const items = keep ? all.filter((x) => !out.includes(x)) : all
  // While the wheel turns, the winner is already in `out`, so keep it on the wheel until it stops.
  const show = spin && keep ? all.filter((x) => !out.slice(0, -1).includes(x)) : items
  useEffect(() => setStatus(`${out.length} kali putar`), [out, setStatus])
  const go = () => {
    if (!items.length || spin) return
    const k = Math.floor(Math.random() * items.length),
      a = 360 / items.length
    setTurn((t) => t - (t % 360) + 360 * 5 + (360 - (k + 0.5) * a))
    setSpin(true)
    setOut([...out, items[k]!])
    after(() => setSpin(false), still ? 50 : 3300)
  }
  const pt = (d: number, r: number) => `${Math.sin((d * Math.PI) / 180) * r} ${-Math.cos((d * Math.PI) / 180) * r}`
  const a = 360 / Math.max(show.length, 1)
  return (
    <Bench
      board={
        <div className="relative size-full">
          <svg viewBox="-54 -56 108 110" className="size-full" role="img" aria-label="Roda putar">
            <motion.g initial={false} animate={{ rotate: turn }} transition={{ duration: still ? 0 : 3.2, ease: [0.15, 0.85, 0.25, 1] }}>
              <circle r="50" fill="#fff" stroke="#161616" strokeWidth="1.5" />
              {show.map((x, i) => {
                const c = show.length % 4 === 1 && i === show.length - 1 ? 2 : i % 4
                return (
                  <g key={x}>
                    {show.length > 1 && (
                      <path
                        d={`M0 0L${pt(i * a, 50)}A50 50 0 ${a > 180 ? 1 : 0} 1 ${pt((i + 1) * a, 50)}z`}
                        fill={TINT[c]}
                        stroke="#161616"
                        strokeWidth="0.3"
                      />
                    )}
                    <text
                      transform={`rotate(${(i + 0.5) * a}) translate(0 -46) rotate(90)`}
                      fontSize={Math.min(7, Math.max(2.4, (a * 50 * Math.PI) / 180 / 1.6), 70 / Math.max(x.length, 2))}
                      dominantBaseline="central"
                      fill={show.length > 1 && c % 2 === 0 ? '#fff' : '#161616'}
                      fontWeight="600"
                    >
                      {x.length > 18 ? `${x.slice(0, 17)}…` : x}
                    </text>
                  </g>
                )
              })}
              <circle r="6" fill="#fff" stroke="#161616" strokeWidth="1.5" />
            </motion.g>
            <path d="M-4-55H4L0-45z" fill="#ba4e00" stroke="#fff" strokeWidth="0.8" />
          </svg>
          {!spin && out.length > 0 && (
            <motion.p
              key={out.length}
              role="status"
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              className="absolute inset-x-0 bottom-[4%] mx-auto w-fit max-w-[90%] bg-ink px-[1em] py-[0.3em] text-center text-[2.6em] text-on-ink shadow-float"
            >
              {out.at(-1)}
            </motion.p>
          )}
        </div>
      }
    >
      <Choice
        label="Isi roda"
        value={kind}
        options={[
          ['angka', 'Angka'],
          ['huruf', 'Huruf'],
          ['kelompok', 'Kelompok'],
          ['sendiri', 'Tulis sendiri'],
        ]}
        onChange={(k) => {
          setKind(k)
          setOut([])
        }}
      />
      {(kind === 'angka' || kind === 'kelompok') && (
        <Slider
          label="Sampai"
          value={kind === 'angka' ? max : Math.min(max, 12)}
          min={2}
          max={kind === 'angka' ? 48 : 12}
          onChange={(v) => {
            setMax(v)
            setOut([])
          }}
        />
      )}
      {kind === 'sendiri' && (
        <label className="grid gap-[0.3em]">
          <span className="font-medium">Satu pilihan tiap baris</span>
          <textarea
            rows={5}
            value={own}
            onChange={(e) => {
              setOwn(e.target.value)
              setOut([])
            }}
            className="border border-line-strong bg-surface p-[0.6em] select-text"
          />
          <span className="t-small text-muted-foreground">Tulisan ini hanya ada di layar ini dan hilang setelah halaman ditutup.</span>
        </label>
      )}
      <Choice
        label="Yang sudah keluar"
        value={keep ? 'ya' : 'tidak'}
        options={[
          ['ya', 'Tidak muncul lagi'],
          ['tidak', 'Boleh muncul lagi'],
        ]}
        onChange={(v) => setKeep(v === 'ya')}
      />
      <Act onPress={go} disabled={spin || !items.length}>
        Putar
      </Act>
      <p className={cn('text-muted-foreground')}>
        {items.length
          ? out
              .slice(0, spin ? -1 : undefined)
              .slice(-12)
              .join(', ')
          : all.length
            ? 'Semua pilihan sudah keluar.'
            : 'Isi rodanya dulu.'}
      </p>
      {!items.length && all.length > 0 && !spin && (
        <Act quiet onPress={() => finish({ summary: 'Semua pilihan sudah mendapat giliran.' })}>
          Selesai
        </Act>
      )}
    </Bench>
  )
}
