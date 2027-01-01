import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { MotionPress, Tap } from '../press.tsx'
import { Act, Choice, Fact, Slider } from '../ui.tsx'
import type { LabProps } from './lab.tsx'
import { C, Lab } from './lab.tsx'

export function Binary(p: LabProps) {
  const [bits, setBits] = useState(0),
    W = [128, 64, 32, 16, 8, 4, 2, 1]
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Nyalakan lampu supaya nilainya 13.', ok: bits === 13, why: '13 = 8 + 4 + 1, ditulis 1101.' },
        { ask: 'Buat bilangan biner 10110.', ok: bits === 22, why: '16 + 4 + 2 = 22.' },
        { ask: 'Buat nilai terbesar dengan delapan lampu.', ok: bits === 255, why: 'Semua lampu menyala: 255, satu kurang dari 2⁸.' },
      ]}
      board={
        <div className="grid h-full content-center gap-[2em] p-[1.4em]">
          <div className="grid grid-cols-8 gap-[0.6em]">
            {W.map((w) => {
              const on = (bits & w) > 0
              return (
                <MotionPress
                  key={w}
                  whileTap={{ scale: 0.95 }}
                  aria-pressed={on}
                  aria-label={`Lampu ${w}`}
                  onPress={() => setBits(bits ^ w)}
                  className={cn('grid justify-items-center gap-[0.5em] border-2 py-[1.2em]', on ? 'border-ink bg-ink text-on-ink' : 'border-line-strong')}
                >
                  <span className="size-[2em] rounded-full border-2 border-current" style={{ background: on ? C.sun : 'transparent' }} />
                  <b className="text-[2em] font-semibold">{on ? 1 : 0}</b>
                  <span className="tnum">{w}</span>
                </MotionPress>
              )
            })}
          </div>
          <p className="tnum text-center text-[3.4em]">{bits}</p>
        </div>
      }
    >
      <dl>
        <Fact name="Biner" value={bits.toString(2)} />
        <Fact name="Desimal" value={bits} />
        <Fact name="Heksadesimal" value={bits.toString(16).toUpperCase()} />
      </dl>
      <p className="text-[1.1em]">
        {W.filter((w) => bits & w).join(' + ') || '0'} = {bits}
      </p>
      <Act quiet onPress={() => setBits(0)}>
        Matikan semua
      </Act>
    </Lab>
  )
}

export const GATES = {
  AND: (a: boolean, b: boolean) => a && b,
  OR: (a: boolean, b: boolean) => a || b,
  XOR: (a: boolean, b: boolean) => a !== b,
  NAND: (a: boolean, b: boolean) => !(a && b),
  NOR: (a: boolean, b: boolean) => !(a || b),
}
export type Gate = keyof typeof GATES
export function Logic(p: LabProps) {
  const [a, setA] = useState(false),
    [b, setB] = useState(false),
    [g, setG] = useState<Gate>('AND')
  const out = GATES[g](a, b),
    on = (v: boolean) => (v ? C.sun : C.grey),
    rows = [
      [false, false],
      [false, true],
      [true, false],
      [true, true],
    ] as const
  const lamp = (y: number, v: boolean, set: () => void, n: string) => (
    <Tap
      as="g"
      role="button"
      tabIndex={0}
      aria-label={`Masukan ${n}, ${v ? 1 : 0}`}
      onPress={set}
      onKeyDown={(e: KeyboardEvent) => e.key === 'Enter' && set()}
      style={{ cursor: 'pointer' }}
    >
      <path d={`M-38 ${y}H-12`} stroke={on(v)} strokeWidth="2" />
      <rect x="-52" y={y - 7} width="14" height="14" rx="2" fill={v ? C.ink : '#fff'} stroke={C.ink} strokeWidth="1.2" />
      <text x="-45" y={y + 3} fontSize="8" textAnchor="middle" fill={v ? '#fff' : C.ink} fontWeight="600">
        {v ? 1 : 0}
      </text>
      <text x="-56" y={y + 2.5} fontSize="6" textAnchor="end">
        {n}
      </text>
    </Tap>
  )
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Nyalakan lampu dengan gerbang AND.', ok: g === 'AND' && out, why: 'AND menyala hanya kalau kedua masukan 1.' },
        { ask: 'Dengan kedua masukan 1, cari gerbang yang lampunya mati.', ok: a && b && !out, why: 'XOR, NAND, dan NOR menghasilkan 0 saat kedua masukan 1.' },
        { ask: 'Nyalakan lampu saat kedua masukan 0.', ok: !a && !b && out, why: 'NAND dan NOR menghasilkan 1 saat kedua masukan 0.' },
      ]}
      board={
        <svg viewBox="-68 -32 136 64" className="size-full" role="group" aria-label={`Gerbang ${g}`}>
          {lamp(-10, a, () => setA(!a), 'A')}
          {lamp(10, b, () => setB(!b), 'B')}
          <path d="M16 0H36" stroke={on(out)} strokeWidth="2" />
          <rect x="-14" y="-17" width="32" height="34" rx="4" fill={C.ink} />
          <text x="2" y="3" fontSize="9" textAnchor="middle" fill="#fff" fontWeight="600">
            {g}
          </text>
          <circle cx="46" r={out ? 14 : 0} fill={C.sun} opacity="0.35" />
          <circle cx="46" r="9" fill={out ? C.sun : '#fff'} stroke={C.ink} strokeWidth="1.2" />
          <text x="46" y="3" fontSize="8" textAnchor="middle" fontWeight="600">
            {out ? 1 : 0}
          </text>
        </svg>
      }
    >
      <Choice label="Gerbang" value={g} options={(Object.keys(GATES) as Gate[]).map((k) => [k, k] as const)} onChange={setG} />
      <table className="w-full text-center text-[1.15em]">
        <thead>
          <tr className="border-b border-line-strong">
            <th className="font-medium">A</th>
            <th className="font-medium">B</th>
            <th className="font-medium">Lampu</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([x, y]) => (
            <tr key={`${x}${y}`} className={cn('tnum', x === a && y === b && 'bg-ink text-on-ink')}>
              <td>{x ? 1 : 0}</td>
              <td>{y ? 1 : 0}</td>
              <td>{GATES[g](x, y) ? 1 : 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Lab>
  )
}

export interface Frame {
  xs: number[]
  look: number[]
  done: number
  swap: boolean
  note: string
}
export function sortFrames(xs0: number[], how: 'gelembung' | 'pilih' | 'sisip'): Frame[] {
  const xs = [...xs0],
    out: Frame[] = [{ xs: [...xs], look: [], done: 0, swap: false, note: 'Siap.' }],
    n = xs.length
  const push = (look: number[], swap: boolean, note: string, done = 0) => out.push({ xs: [...xs], look, swap, note, done })
  if (how === 'gelembung')
    for (let i = 0; i < n - 1; i++) {
      let moved = false
      for (let j = 0; j < n - 1 - i; j++) {
        const [a, b] = [xs[j]!, xs[j + 1]!]
        push([j, j + 1], false, `Bandingkan ${a} dan ${b}.`, i)
        if (a > b) {
          xs[j] = b
          xs[j + 1] = a
          moved = true
          push([j, j + 1], true, `Tukar ${a} dan ${b}.`, i)
        }
      }
      if (!moved) break
    }
  if (how === 'pilih')
    for (let i = 0; i < n - 1; i++) {
      let m = i
      for (let j = i + 1; j < n; j++) {
        push([m, j], false, `Terkecil sementara ${xs[m]}, lihat ${xs[j]}.`, i)
        if (xs[j]! < xs[m]!) m = j
      }
      if (m !== i) {
        const a = xs[i]!
        xs[i] = xs[m]!
        xs[m] = a
        push([i, m], true, `Pindahkan ${xs[i]} ke urutan ${i + 1}.`, i + 1)
      }
    }
  if (how === 'sisip')
    for (let i = 1; i < n; i++)
      for (let j = i; j > 0; j--) {
        push([j - 1, j], false, `Bandingkan ${xs[j - 1]} dan ${xs[j]}.`, 0)
        if (xs[j - 1]! <= xs[j]!) break
        const a = xs[j]!
        xs[j] = xs[j - 1]!
        xs[j - 1] = a
        push([j - 1, j], true, `Sisipkan ${a} lebih ke kiri.`, 0)
      }
  push([], false, 'Sudah urut.', n)
  return out
}
export const countFrames = (f: Frame[]) => ({ compare: f.filter((x) => x.look.length && !x.swap).length, swap: f.filter((x) => x.swap).length })
const DATA = { acak: [5, 2, 8, 1, 6, 3, 7], hampir: [1, 2, 4, 3, 5, 6, 7], terbalik: [7, 6, 5, 4, 3, 2, 1] }
export function Sorting(p: LabProps) {
  const [how, setHow] = useState<'gelembung' | 'pilih' | 'sisip'>('gelembung'),
    [data, setData] = useState<keyof typeof DATA>('acak'),
    [k, setK] = useState(0)
  const f = useMemo(() => sortFrames(DATA[data], how), [data, how]),
    s = f[Math.min(k, f.length - 1)]!,
    c = countFrames(f.slice(0, k + 1)),
    end = k >= f.length - 1
  const reset = (fn: () => void) => {
    fn()
    setK(0)
  }
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Urutkan data acak sampai selesai dengan pengurutan gelembung.',
          ok: end && how === 'gelembung' && data === 'acak',
          why: 'Dua angka yang bersebelahan dibandingkan, lalu ditukar kalau terbalik.',
        },
        {
          ask: 'Selesaikan data terbalik dengan paling sedikit pertukaran.',
          ok: end && how === 'pilih' && data === 'terbalik',
          why: 'Pengurutan pilih hanya menukar sekali untuk tiap tempat.',
        },
        {
          ask: 'Selesaikan data hampir urut dengan perbandingan kurang dari 10.',
          ok: end && how === 'sisip' && data === 'hampir',
          why: 'Pengurutan sisip berhenti lebih cepat kalau datanya hampir urut.',
        },
      ]}
      board={
        <div className="flex h-full flex-col p-[1.4em]">
          <div className="flex min-h-0 flex-1 items-end gap-[2%]">
            {s.xs.map((x, i) => (
              <motion.div layout key={x} transition={{ duration: 0.3 }} className="flex h-full flex-1 flex-col items-center justify-end">
                <span
                  className={cn(
                    'flex w-full items-start justify-center pt-[0.3em] text-[1.4em] font-semibold',
                    s.look.includes(i) ? (s.swap ? 'bg-team-2 text-white' : 'bg-ink text-on-ink') : 'bg-line',
                  )}
                  style={{ height: `${x * 11 + 10}%` }}
                >
                  {x}
                </span>
              </motion.div>
            ))}
          </div>
          <p role="status" className="mt-[0.7em] text-center text-[1.4em]">
            {s.note}
          </p>
        </div>
      }
    >
      <Choice
        label="Cara"
        value={how}
        options={[
          ['gelembung', 'Gelembung'],
          ['pilih', 'Pilih'],
          ['sisip', 'Sisip'],
        ]}
        onChange={(v) => reset(() => setHow(v))}
      />
      <Choice
        label="Data"
        value={data}
        options={[
          ['acak', 'Acak'],
          ['hampir', 'Hampir urut'],
          ['terbalik', 'Terbalik'],
        ]}
        onChange={(v) => reset(() => setData(v))}
      />
      <div className="flex flex-wrap gap-[0.5em]">
        <Act quiet disabled={k === 0} onPress={() => setK(k - 1)}>
          Mundur
        </Act>
        <Act quiet disabled={end} onPress={() => setK(k + 1)}>
          Langkah berikutnya
        </Act>
        <Act quiet disabled={end} onPress={() => setK(f.length - 1)}>
          Ke akhir
        </Act>
      </div>
      <dl>
        <Fact name="Perbandingan" value={c.compare} />
        <Fact name="Pertukaran" value={c.swap} />
      </dl>
    </Lab>
  )
}

export const shiftText = (s: string, n: number) =>
  s.toUpperCase().replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + n + 26 * 4) % 26) + 65))
export function Cipher(p: LabProps) {
  const [n, setN] = useState(3),
    [msg, setMsg] = useState('BELAJAR'),
    secret = shiftText('GOTONG ROYONG', 7),
    out = shiftText(msg, n),
    A = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
  const at = (i: number, r: number) => {
    const q = (i / 26) * 2 * Math.PI
    return { x: Math.sin(q) * r, y: -Math.cos(q) * r + 1.6 }
  }
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Ubah BELAJAR dengan geseran 5.',
          ok: msg.trim().toUpperCase() === 'BELAJAR' && n === 5,
          why: 'B menjadi G, E menjadi J, dan seterusnya: GJQFOFW.',
        },
        {
          ask: `Pecahkan pesan ${secret}. Tulis pesannya, lalu cari geserannya.`,
          ok: out === 'GOTONG ROYONG',
          why: 'Pesannya GOTONG ROYONG, digeser 7. Geser mundur 7 untuk membacanya.',
        },
      ]}
      board={
        <svg viewBox="-52 -52 104 104" className="size-full" role="img" aria-label={`Roda sandi dengan geseran ${n}`}>
          <circle r="49" fill={C.ink} />
          <circle r="36" fill="#fff" />
          {A.map((c, i) => (
            <text key={c} {...at(i, 42)} fontSize="5" textAnchor="middle" fill="#fff" fontWeight="600">
              {c}
            </text>
          ))}
          <motion.g initial={false} animate={{ rotate: (-n * 360) / 26 }}>
            {A.map((c, i) => {
              const q = at(i, 30)
              return (
                <motion.text
                  key={c}
                  x={q.x}
                  y={q.y}
                  fontSize="5"
                  textAnchor="middle"
                  initial={false}
                  animate={{ rotate: (n * 360) / 26 }}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                >
                  {c}
                </motion.text>
              )
            })}
          </motion.g>
          <circle r="22" fill={C.pale} />
          <text y="-2" fontSize="5" textAnchor="middle" fill="#525252">
            Geser
          </text>
          <text y="9" fontSize="13" textAnchor="middle" fontWeight="600">
            {n}
          </text>
        </svg>
      }
    >
      <Slider label="Geseran" value={n} min={-25} max={25} onChange={setN} />
      <label className="grid gap-[0.3em]">
        <span className="font-medium">Pesan</span>
        <input
          value={msg}
          maxLength={40}
          onChange={(e) => setMsg(e.target.value)}
          autoComplete="off"
          className="h-[3em] border border-line-strong bg-surface px-[0.8em] text-[1.2em] uppercase select-text"
        />
      </label>
      <p className="text-muted-foreground">Hasil sandi</p>
      <p className="text-[1.9em] wrap-anywhere">{out || '…'}</p>
      <p className="t-small text-muted-foreground">
        Huruf luar: pesan asli. Huruf dalam: hasil sandi. Sandi geser mudah ditebak, jadi jangan dipakai untuk kata sandi.
      </p>
    </Lab>
  )
}
