import { motion } from 'motion/react'
import { useState } from 'react'
import { Die } from '../engines/dice.tsx'
import type { PictureName } from '../pictures.tsx'
import { Picture } from '../pictures.tsx'
import { Press } from '../press.tsx'
import { Act, Choice, Fact, Slider, say } from '../ui.tsx'
import type { LabProps } from './lab.tsx'
import { C, Lab, near } from './lab.tsx'

export function NumberLine(p: LabProps) {
  const [a, setA] = useState(-2),
    [b, setB] = useState(5),
    [op, setOp] = useState<'+' | '-'>('+')
  const step = op === '+' ? b : -b,
    r = a + step,
    x = (n: number) => n * 4.6
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Tunjukkan −4 + 7.', ok: a === -4 && b === 7 && op === '+', why: 'Dari −4 melangkah 7 ke kanan, berhenti di 3.' },
        { ask: 'Tunjukkan 2 − (−5).', ok: a === 2 && b === -5 && op === '-', why: 'Mengurangi bilangan negatif sama dengan melangkah ke kanan: 2 + 5 = 7.' },
        { ask: 'Buat pengurangan yang hasilnya −6.', ok: op === '-' && r === -6, why: 'Banyak jawaban, misalnya −1 − 5 atau 2 − 8.' },
      ]}
      board={
        <svg viewBox="-60 -36 120 58" className="size-full" role="img" aria-label={`Garis bilangan, hasil ${r}`}>
          <path d="M-58 0H58" stroke={C.ink} strokeWidth="0.7" />
          {Array.from({ length: 25 }, (_, i) => i - 12).map((n) => (
            <g key={n}>
              <path d={`M${x(n)}-1.8v3.6`} stroke={C.ink} strokeWidth={n ? 0.4 : 0.9} />
              <text x={x(n)} y="6.5" fontSize="2.9" textAnchor="middle" fontWeight={n === a || n === r ? 700 : 400}>
                {say(n)}
              </text>
            </g>
          ))}
          {Array.from({ length: Math.abs(step) }, (_, i) => {
            const d = Math.sign(step),
              s = x(a + d * i),
              e = x(a + d * (i + 1))
            return (
              Math.abs(a + d * (i + 1)) <= 12 && (
                <motion.path
                  key={`${a}${step}${i}`}
                  d={`M${s}-2Q${(s + e) / 2}-10 ${e}-2`}
                  fill="none"
                  stroke={C.blue}
                  strokeWidth="0.7"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: i * 0.12 }}
                />
              )
            )
          })}
          <circle cx={x(a)} r="1.7" fill={C.ink} />
          {Math.abs(r) <= 12 && (
            <>
              <circle cx={x(r)} r="1.9" fill={C.orange} />
              <text x={x(r)} y="14" fontSize="4.2" fill={C.orange} textAnchor="middle" fontWeight="600">
                {say(r)}
              </text>
            </>
          )}
          <text y="-22" fontSize="8" textAnchor="middle">
            {say(a)} {op === '+' ? '+' : '−'} {b < 0 ? `(${say(b)})` : b} = {say(r)}
          </text>
        </svg>
      }
    >
      <Slider label="Bilangan pertama" value={a} min={-10} max={10} onChange={setA} format={(n) => say(n)} />
      <Choice
        label="Operasi"
        value={op}
        options={[
          ['+', 'Tambah'],
          ['-', 'Kurang'],
        ]}
        onChange={setOp}
      />
      <Slider label="Bilangan kedua" value={b} min={-10} max={10} onChange={setB} format={(n) => say(n)} />
      <dl>
        <Fact name="Arah langkah" value={step === 0 ? 'diam' : `${Math.abs(step)} ke ${step > 0 ? 'kanan' : 'kiri'}`} />
        {Math.abs(r) > 12 && <Fact name="Hasil" value={`${say(r)}, di luar garis`} />}
      </dl>
    </Lab>
  )
}

const g = (a: number, b: number): number => (b ? g(b, a % b) : a)
export const simple = (a: number, b: number) => {
  const k = g(a, b) || 1
  return `${a / k}/${b / k}`
}
export function Fraction(p: LabProps) {
  const [n1, setN1] = useState(1),
    [d1, setD1] = useState(2),
    [n2, setN2] = useState(1),
    [d2, setD2] = useState(4)
  const a = Math.min(n1, d1),
    b = Math.min(n2, d2),
    v1 = a / d1,
    v2 = b / d2
  const pie = (n: number, d: number, cx: number) => (
    <g transform={`translate(${cx} 0)`}>
      <circle r="25" fill="#b28600" />
      <circle r="22.5" fill="#fcf4d6" />
      {Array.from({ length: d }, (_, i) => {
        const at = (k: number) => {
          const q = (k / d) * 2 * Math.PI
          return `${(Math.sin(q) * 22.5).toFixed(3)} ${(-Math.cos(q) * 22.5).toFixed(3)}`
        }
        return (
          <g key={i}>
            {i < n &&
              (d === 1 ? (
                <circle r="22.5" fill="#f1c21b" />
              ) : (
                <motion.path initial={{ opacity: 0 }} animate={{ opacity: 1 }} d={`M0 0L${at(i)}A22.5 22.5 0 0 1 ${at(i + 1)}z`} fill="#f1c21b" />
              ))}
            {d > 1 && <path d={`M0 0L${at(i)}`} stroke="#92400e" strokeWidth="0.8" />}
          </g>
        )
      })}
      <text y="36" fontSize="8" textAnchor="middle" fontWeight="600">
        {n}/{d}
      </text>
    </g>
  )
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Buat dua pecahan senilai dengan penyebut berbeda.',
          ok: near(v1, v2, 1e-6) && d1 !== d2 && a > 0,
          why: 'Bagian yang diambil sama besar walau jumlah potongannya berbeda.',
        },
        {
          ask: 'Tunjukkan bahwa 1/3 lebih besar dari 1/4.',
          ok: (a === 1 && d1 === 3 && b === 1 && d2 === 4) || (a === 1 && d1 === 4 && b === 1 && d2 === 3),
          why: 'Makin banyak potongan, makin kecil tiap potongnya.',
        },
        {
          ask: 'Buat pecahan yang senilai dengan 6/8.',
          ok: [v1, v2].includes(0.75) && [d1, d2].some((d, i) => d === 4 && [a, b][i] === 3),
          why: '6/8 disederhanakan menjadi 3/4 karena keduanya dibagi 2.',
        },
      ]}
      board={
        <svg viewBox="-62 -30 124 74" className="size-full" role="img" aria-label={`Martabak ${a} per ${d1} dan ${b} per ${d2}`}>
          {pie(a, d1, -31)}
          {pie(b, d2, 31)}
          <text y="4" fontSize="13" textAnchor="middle">
            {near(v1, v2, 1e-6) ? '=' : v1 > v2 ? '>' : '<'}
          </text>
        </svg>
      }
    >
      <Slider label="Kiri: potongan diambil" value={a} min={0} max={d1} onChange={setN1} />
      <Slider label="Kiri: jumlah potongan" value={d1} min={1} max={12} onChange={setD1} />
      <Slider label="Kanan: potongan diambil" value={b} min={0} max={d2} onChange={setN2} />
      <Slider label="Kanan: jumlah potongan" value={d2} min={1} max={12} onChange={setD2} />
      <dl>
        <Fact name="Bentuk sederhana" value={`${simple(a, d1)} dan ${simple(b, d2)}`} />
      </dl>
    </Lab>
  )
}

export function Percent(p: LabProps) {
  const [pc, setPc] = useState(25),
    [price, setPrice] = useState(80000),
    [mode, setMode] = useState<'diskon' | 'tambah'>('diskon')
  const part = (price * pc) / 100,
    end = mode === 'diskon' ? price - part : price + part,
    rp = (n: number) => `Rp${say(n)}`
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Tunjukkan diskon yang sama dengan seperempat harga.', ok: mode === 'diskon' && pc === 25, why: '25% = 25/100 = 1/4.' },
        {
          ask: 'Buat harga akhir Rp60.000 dari harga awal Rp80.000.',
          ok: price === 80000 && end === 60000,
          why: 'Potongannya Rp20.000, yaitu 25% dari Rp80.000.',
        },
        { ask: 'Buat harga Rp50.000 naik menjadi Rp55.000.', ok: price === 50000 && end === 55000, why: 'Kenaikan Rp5.000 dari Rp50.000 adalah 10%.' },
      ]}
      board={
        <div className="grid h-full place-content-center gap-[1em] p-[1.2em] text-center">
          <div className="mx-auto grid grid-cols-10 gap-[0.2em]" role="img" aria-label={`${pc} dari 100 petak`}>
            {Array.from({ length: 100 }, (_, i) => (
              <motion.span key={i} className="size-[1.7em] rounded-[2px]" initial={false} animate={{ backgroundColor: i < pc ? C.ink : '#e0e0e0' }} />
            ))}
          </div>
          <p className="tnum text-[2.2em]">
            {rp(price)} {mode === 'diskon' ? '−' : '+'} {rp(part)} = <b className="font-semibold">{rp(end)}</b>
          </p>
        </div>
      }
    >
      <Choice
        label="Hitung"
        value={mode}
        options={[
          ['diskon', 'Diskon'],
          ['tambah', 'Kenaikan'],
        ]}
        onChange={setMode}
      />
      <Slider label="Persen" value={pc} min={0} max={100} step={5} unit="%" onChange={setPc} />
      <Slider label="Harga awal" value={price} min={10000} max={200000} step={10000} onChange={setPrice} format={rp} />
      <dl>
        <Fact name="Pecahan" value={pc ? simple(pc, 100) : '0'} />
        <Fact name="Desimal" value={say(pc / 100)} />
      </dl>
    </Lab>
  )
}

const WAYS = [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]
export function Dice(p: LabProps) {
  const [two, setTwo] = useState(false),
    [log, setLog] = useState<number[]>([]),
    [last, setLast] = useState<[number, number]>([1, 1]),
    [spin, setSpin] = useState(0)
  const d = () => 1 + Math.floor(Math.random() * 6)
  const roll = (n: number) => {
    const r = Array.from({ length: n }, () => [d(), d()] as [number, number])
    setLast(r.at(-1)!)
    setSpin(spin + 1)
    setLog([...log, ...r.map(([a, b]) => (two ? a + b : a))])
  }
  const faces = two ? Array.from({ length: 11 }, (_, i) => i + 2) : [1, 2, 3, 4, 5, 6],
    count = (f: number) => log.filter((x) => x === f).length,
    max = Math.max(...faces.map((f) => count(f) / Math.max(1, log.length)), two ? 0.17 : 0.17)
  const chance = (f: number) => (two ? WAYS[f]! / 36 : 1 / 6)
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Lempar satu dadu sampai 100 kali atau lebih.',
          ok: !two && log.length >= 100,
          why: 'Makin banyak lemparan, frekuensi relatif makin dekat ke 1/6.',
        },
        {
          ask: 'Lempar dua dadu sampai 200 kali atau lebih. Jumlah mana yang paling sering?',
          ok: two && log.length >= 200,
          why: 'Jumlah 7 punya peluang terbesar, 6 dari 36 kemungkinan.',
        },
      ]}
      board={
        <div className="flex h-full flex-col gap-[1em] p-[1.4em]">
          <div className="flex justify-center gap-[1em]">
            <Die value={last[0]} spin={spin} className="size-[6em]" />
            {two && <Die value={last[1]} spin={spin + 0.5} className="size-[6em]" />}
          </div>
          <div className="flex min-h-0 flex-1 items-end gap-[2%]" role="img" aria-label="Diagram hasil lemparan">
            {faces.map((f) => (
              <div key={f} className="relative flex h-full flex-1 flex-col items-center justify-end">
                <span className="tnum t-small">{count(f)}</span>
                <div className="relative w-full" style={{ height: '80%' }}>
                  <motion.span
                    className="absolute inset-x-[10%] bottom-0 bg-ink"
                    initial={false}
                    animate={{ height: `${log.length ? (count(f) / log.length / max) * 100 : 0}%` }}
                  />
                  <span className="absolute inset-x-0 border-t-[0.25em] border-dashed border-team-2" style={{ bottom: `${(chance(f) / max) * 100}%` }} />
                </div>
                <b className="tnum font-semibold">{f}</b>
              </div>
            ))}
          </div>
        </div>
      }
    >
      <Choice
        label="Banyak dadu"
        value={two ? 2 : 1}
        options={[
          [1, 'Satu dadu'],
          [2, 'Dua dadu'],
        ]}
        onChange={(v) => {
          setTwo(v === 2)
          setLog([])
        }}
      />
      <div className="flex flex-wrap gap-[0.5em]">
        <Act quiet onPress={() => roll(1)}>
          Lempar 1
        </Act>
        <Act quiet onPress={() => roll(10)}>
          Lempar 10
        </Act>
        <Act quiet onPress={() => roll(100)}>
          Lempar 100
        </Act>
      </div>
      <Act quiet onPress={() => setLog([])} disabled={!log.length}>
        Hapus catatan
      </Act>
      <dl>
        <Fact name="Jumlah lemparan" value={log.length} />
      </dl>
      <p>Batang hitam: hasil lemparan. Garis putus-putus jingga: peluang menurut hitungan.</p>
    </Lab>
  )
}

export const stats = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b),
    n = s.length,
    mid = n % 2 ? s[(n - 1) / 2]! : (s[n / 2 - 1]! + s[n / 2]!) / 2,
    c = new Map<number, number>()
  s.forEach((x) => c.set(x, (c.get(x) ?? 0) + 1))
  const top = Math.max(...c.values())
  return {
    mean: s.reduce((a, b) => a + b, 0) / n,
    median: mid,
    mode: top > 1 ? [...c].filter(([, v]) => v === top).map(([k]) => k) : [],
    range: s.at(-1)! - s[0]!,
  }
}
export function Stats(p: LabProps) {
  const [xs, setXs] = useState([6, 7, 7, 8, 9]),
    s = stats(xs)
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Buat rata-rata tepat 8.', ok: s.mean === 8, why: 'Jumlah data dibagi banyak data sama dengan 8.' },
        {
          ask: 'Buat rata-rata lebih kecil dari median.',
          ok: s.mean < s.median,
          why: 'Satu nilai yang sangat kecil menarik rata-rata turun, median hampir tidak berubah.',
        },
        { ask: 'Buat data dengan dua modus.', ok: s.mode.length === 2, why: 'Dua nilai muncul sama sering, dan paling sering.' },
      ]}
      board={
        <div className="flex h-full flex-col p-[1.4em]">
          <div className="relative flex min-h-0 flex-1 items-end gap-[2%]">
            {xs.map((x, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end">
                <b className="tnum text-[1.3em] font-semibold">{x}</b>
                <motion.span className="w-[80%] bg-ink" initial={false} animate={{ height: `${x * 8}%` }} />
              </div>
            ))}
            <motion.span className="absolute inset-x-0 border-t-[0.25em] border-dashed border-team-2" initial={false} animate={{ bottom: `${s.mean * 8}%` }} />
          </div>
          <div className="mt-[0.5em] flex gap-[2%]">
            {xs.map((x, i) => (
              <div key={i} className="grid flex-1 justify-items-center gap-[0.3em]">
                <Press
                  aria-label={`Tambah data ${i + 1}`}
                  onPress={() => setXs(xs.map((v, k) => (k === i ? Math.min(10, v + 1) : v)))}
                  className="grid size-[max(2.2em,40px)] place-items-center border border-line-strong text-[1.2em] font-semibold"
                >
                  +
                </Press>
                <Press
                  aria-label={`Kurangi data ${i + 1}, sekarang ${x}`}
                  onPress={() => setXs(xs.map((v, k) => (k === i ? Math.max(0, v - 1) : v)))}
                  className="grid size-[max(2.2em,40px)] place-items-center border border-line-strong text-[1.2em] font-semibold"
                >
                  −
                </Press>
              </div>
            ))}
          </div>
        </div>
      }
    >
      <div className="flex gap-[0.5em]">
        <Act quiet disabled={xs.length >= 10} onPress={() => setXs([...xs, 5])}>
          Tambah data
        </Act>
        <Act quiet disabled={xs.length <= 3} onPress={() => setXs(xs.slice(0, -1))}>
          Buang data
        </Act>
      </div>
      <dl>
        <Fact name="Urut" value={[...xs].sort((a, b) => a - b).join(', ')} />
        <Fact name="Rata-rata" value={say(s.mean)} />
        <Fact name="Median" value={say(s.median)} />
        <Fact name="Modus" value={s.mode.length ? s.mode.join(' dan ') : 'tidak ada'} />
        <Fact name="Jangkauan" value={s.range} />
      </dl>
      <p>Garis putus-putus menunjukkan rata-rata.</p>
    </Lab>
  )
}

const BASE = [
  ['Tepung', 200, 'g', 'flour'],
  ['Telur', 2, 'butir', 'egg'],
  ['Gula', 80, 'g', 'sugar'],
  ['Susu', 300, 'ml', 'milk'],
] as const satisfies readonly (readonly [string, number, string, PictureName])[]
export function Recipe(p: LabProps) {
  const [n, setN] = useState(4)
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Atur resep supaya memakai 5 butir telur.', ok: n === 10, why: 'Untuk 4 orang perlu 2 telur, jadi 5 telur untuk 10 orang.' },
        { ask: 'Atur resep supaya tepungnya 300 g.', ok: n === 6, why: '300 : 200 = 1,5, lalu 4 × 1,5 = 6 orang.' },
        { ask: 'Atur resep untuk separuh dari resep awal.', ok: n === 2, why: 'Semua bahan dibagi 2 supaya perbandingannya tetap.' },
      ]}
      board={
        <div className="grid h-full content-center gap-[0.8em] p-[1.6em]">
          <p className="text-[2em]">Panekuk untuk {n} orang</p>
          {BASE.map(([name, q, u, picture]) => {
            const v = (q * n) / 4
            return (
              <div key={name} className="grid grid-cols-[2.4em_5em_1fr_6em] items-center gap-[0.8em] text-[1.25em]">
                <Picture name={picture} className="size-[2.2em]" />
                <span>{name}</span>
                <span className="h-[1em] bg-line">
                  <motion.span className="block h-full bg-ink" initial={false} animate={{ width: `${(n / 12) * 100}%` }} />
                </span>
                <b className="tnum text-right font-semibold">
                  {say(v)} {u}
                </b>
              </div>
            )
          })}
        </div>
      }
    >
      <Slider label="Banyak orang" value={n} min={1} max={12} onChange={setN} />
      <p>Resep awal untuk 4 orang: 200 g tepung, 2 butir telur, 80 g gula, dan 300 ml susu.</p>
      <dl>
        <Fact name="Faktor pengali" value={`${n}/4 = ${say(n / 4)}`} />
        <Fact name="Tepung banding gula" value="5 : 2, selalu tetap" />
      </dl>
    </Lab>
  )
}

export function Zakat(p: LabProps) {
  const [kind, setKind] = useState<'fitrah' | 'mal' | 'tani'>('fitrah'),
    [people, setPeople] = useState(4),
    [wealth, setWealth] = useState(100),
    [gold, setGold] = useState(1500000),
    [crop, setCrop] = useState(1000),
    [rain, setRain] = useState(true)
  const nisab = (85 * gold) / 1e6,
    due = wealth >= nisab,
    rp = (jt: number) => `Rp${say(jt)} juta`,
    rate = rain ? 10 : 5,
    cropDue = crop >= 653
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Hitung beras zakat fitrah untuk keluarga 6 orang.', ok: kind === 'fitrah' && people === 6, why: '6 × 2,5 kg = 15 kg beras.' },
        { ask: 'Tunjukkan harta yang belum wajib zakat mal.', ok: kind === 'mal' && !due, why: 'Hartanya belum mencapai nisab senilai 85 gram emas.' },
        {
          ask: 'Tunjukkan panen 1.000 kg dari sawah dengan pompa.',
          ok: kind === 'tani' && crop === 1000 && !rain,
          why: 'Pengairan berbiaya dikenai 5%, jadi 50 kg.',
        },
      ]}
      board={
        <div className="grid h-full place-content-center gap-[0.6em] p-[1.6em] text-center">
          {kind === 'fitrah' ? (
            <>
              <p className="flex max-w-[16em] flex-wrap justify-center gap-[0.2em]">
                {Array.from({ length: people }, (_, i) => (
                  <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <Picture name="rice" className="size-[3em]" />
                  </motion.span>
                ))}
              </p>
              <p className="tnum text-[2.4em]">
                {people} × 2,5 kg = {say(people * 2.5)} kg
              </p>
            </>
          ) : kind === 'mal' ? (
            <>
              <div className="mx-auto h-[2.4em] w-[26em] max-w-full bg-line">
                <div className="relative h-full">
                  <motion.span className="block h-full bg-ink" initial={false} animate={{ width: `${Math.min(100, wealth / 4)}%` }} />
                  <span className="absolute inset-y-[-0.5em] border-l-[0.25em] border-team-2" style={{ left: `${Math.min(100, nisab / 4)}%` }} />
                </div>
              </div>
              <p>Garis jingga: nisab {rp(nisab)}</p>
              <p className="tnum text-[2.4em]">{due ? `2,5% = ${rp(wealth * 0.025)}` : 'Belum wajib zakat'}</p>
            </>
          ) : (
            <>
              <Picture name="riceplant" className="mx-auto size-[4.5em]" />
              <p className="tnum text-[2.4em]">{cropDue ? `${rate}% × ${say(crop)} kg = ${say((crop * rate) / 100)} kg` : 'Belum mencapai nisab'}</p>
            </>
          )}
        </div>
      }
    >
      <Choice
        label="Jenis"
        value={kind}
        options={[
          ['fitrah', 'Zakat fitrah'],
          ['mal', 'Zakat mal'],
          ['tani', 'Hasil tani'],
        ]}
        onChange={setKind}
      />
      {kind === 'fitrah' && <Slider label="Anggota keluarga" value={people} min={1} max={12} unit="orang" onChange={setPeople} />}
      {kind === 'mal' && (
        <>
          <Slider label="Harta tersimpan satu tahun" value={wealth} min={20} max={400} step={20} onChange={setWealth} format={rp} />
          <Slider label="Harga emas tiap gram" value={gold} min={1000000} max={4000000} step={100000} onChange={setGold} format={(v) => `Rp${say(v)}`} />
        </>
      )}
      {kind === 'tani' && (
        <>
          <Slider label="Hasil panen" value={crop} min={200} max={3000} step={100} unit="kg" onChange={setCrop} />
          <Choice
            label="Pengairan"
            value={rain ? 'hujan' : 'pompa'}
            options={[
              ['hujan', 'Air hujan'],
              ['pompa', 'Dengan biaya'],
            ]}
            onChange={(v) => setRain(v === 'hujan')}
          />
        </>
      )}
      <p className="t-small text-muted-foreground">
        Harga emas hanya contoh, isi sesuai harga hari ini. Nisab hasil tani dihitung 653 kg gabah. Ketentuan bisa berbeda, ikuti penjelasan guru dan lembaga
        zakat setempat.
      </p>
    </Lab>
  )
}
