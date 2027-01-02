import { motion } from 'motion/react'
import { useMemo, useRef, useState } from 'react'
import { useMotion } from '../../lib/motion.tsx'
import { useFrame } from '../hooks.ts'
import type { PictureName } from '../pictures.tsx'
import { Picture } from '../pictures.tsx'
import { Press, Tap } from '../press.tsx'
import { Choice, Fact, Slider, say } from '../ui.tsx'
import type { LabProps } from './lab.tsx'
import { C, Lab, near } from './lab.tsx'

export function Circuit(p: LabProps) {
  const [v, setV] = useState(6),
    [r1, setR1] = useState(6),
    [r2, setR2] = useState(6),
    [mode, setMode] = useState<'satu' | 'seri' | 'paralel'>('satu'),
    [on, setOn] = useState(true)
  const { still } = useMotion()
  const [t, setT] = useState(0)
  const R = mode === 'seri' ? r1 + r2 : mode === 'paralel' ? (r1 * r2) / (r1 + r2) : r1,
    I = on ? v / R : 0
  const p1 = mode === 'seri' ? I * I * r1 : on ? (v * v) / r1 : 0,
    p2 = mode === 'seri' ? I * I * r2 : on && mode === 'paralel' ? (v * v) / r2 : 0
  useFrame((dt) => setT((x) => (x + dt * Math.min(I, 6) * 6) % 10), !still && on)
  const bulb = (x: number, y: number, w: number) => (
    <g transform={`translate(${x} ${y})`}>
      <circle r={7 + Math.min(12, w * 1.2)} fill="#fde047" opacity={Math.min(0.75, w / 12)} />
      <circle r="6" fill={w > 0 ? '#fddc69' : '#fff'} stroke={C.ink} strokeWidth="1" />
      <path d="M-4.2-4.2 4.2 4.2M4.2-4.2-4.2 4.2" stroke={C.ink} strokeWidth="0.8" />
    </g>
  )
  const wire = mode === 'paralel' ? ['M-40 20V-25H0V-5M0 7V20H-40', 'M0-25H36V-5M36 7V20H0'] : ['M-40 20V-25H36V20H-40']
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Dengan satu lampu 6 Ω, buat arus 2 A.', ok: on && mode === 'satu' && r1 === 6 && v === 12, why: 'I = V : R = 12 : 6 = 2 A.' },
        {
          ask: 'Dua lampu 6 Ω pada 12 V: buat keduanya redup dengan arus 1 A.',
          ok: on && mode === 'seri' && r1 === 6 && r2 === 6 && v === 12,
          why: 'Hambatan seri dijumlahkan, 6 + 6 = 12 Ω.',
        },
        {
          ask: 'Buat hambatan total 3 Ω dari dua lampu.',
          ok: mode === 'paralel' && near(R, 3, 0.001),
          why: 'Dua lampu 6 Ω sejajar memberi jalan kedua, jadi hambatan totalnya setengahnya.',
        },
      ]}
      board={
        <svg viewBox="-56 -44 112 80" className="size-full" role="img" aria-label="Rangkaian listrik">
          {wire.map((d) => (
            <path key={d} d={d} fill="none" stroke={C.ink} strokeWidth="1.2" />
          ))}
          {on &&
            wire.map((d, i) => (
              <path
                key={`a${d}`}
                d={d}
                fill="none"
                stroke={C.sun}
                strokeWidth="1.8"
                strokeDasharray="0.1 4.9"
                strokeLinecap="round"
                strokeDashoffset={-t * (mode === 'paralel' && i ? r1 / (r1 + r2) + 0.3 : 1)}
              />
            ))}
          <rect x="-44" y="-8" width="8" height="8" fill="#fff" />
          <path d="M-46-6h12M-43-2h6" stroke={C.ink} strokeWidth="1.4" />
          <text x="-49" y="-2" fontSize="5" textAnchor="end" />
          <text x="-33" y="-2" fontSize="5">
            {v} V
          </text>
          <Tap as="g" onPress={() => setOn(!on)} style={{ cursor: 'pointer' }}>
            <rect x="-28" y="12" width="18" height="16" fill="#fff" />
            <circle cx="-26" cy="20" r="1.4" />
            <circle cx="-12" cy="20" r="1.4" />
            <motion.path
              d="M-26 20H-12"
              stroke={C.ink}
              strokeWidth="1.6"
              strokeLinecap="round"
              initial={false}
              animate={{ rotate: on ? 0 : -32 }}
              style={{ transformBox: 'fill-box', originX: 0, originY: 0.5 }}
            />
          </Tap>
          {mode === 'satu' && bulb(0, -25, p1)}
          {mode === 'seri' && (
            <>
              {bulb(-14, -25, p1)}
              {bulb(18, -25, p2)}
            </>
          )}
          {mode === 'paralel' && (
            <>
              {bulb(0, 1, p1)}
              {bulb(36, 1, p2)}
            </>
          )}
        </svg>
      }
    >
      <Choice
        label="Susunan"
        value={mode}
        options={[
          ['satu', 'Satu lampu'],
          ['seri', 'Seri'],
          ['paralel', 'Paralel'],
        ]}
        onChange={setMode}
      />
      <Choice
        label="Sakelar"
        value={on ? 'tutup' : 'buka'}
        options={[
          ['tutup', 'Tertutup'],
          ['buka', 'Terbuka'],
        ]}
        onChange={(x) => setOn(x === 'tutup')}
      />
      <Slider label="Tegangan" value={v} min={3} max={12} step={1.5} unit="V" onChange={setV} />
      <Slider label="Lampu 1" value={r1} min={2} max={12} step={2} unit="Ω" onChange={setR1} />
      {mode !== 'satu' && <Slider label="Lampu 2" value={r2} min={2} max={12} step={2} unit="Ω" onChange={setR2} />}
      <dl>
        <Fact name="Hambatan total" value={`${say(R)} Ω`} />
        <Fact name="Arus total" value={`${say(I)} A`} />
        <Fact name="Daya" value={`${say(v * I)} W`} />
      </dl>
    </Lab>
  )
}

const LIQUIDS = [
  ['Air jeruk nipis', 2],
  ['Cuka dapur', 3],
  ['Kopi', 5],
  ['Air murni', 7],
  ['Larutan soda kue', 8],
  ['Air sabun', 10],
  ['Pembersih lantai basa', 12],
] as const
const PH = [
  '#da1e28',
  '#da1e28',
  '#eb6200',
  '#ff832b',
  '#f1c21b',
  '#f1c21b',
  '#a3e635',
  '#22c55e',
  '#14b8a6',
  '#0ea5e9',
  '#0f62fe',
  '#4338ca',
  '#6929c4',
  '#6929c4',
  '#581c87',
]
export function Ph(p: LabProps) {
  const [i, setI] = useState(3),
    [dip, setDip] = useState<string[]>([])
  const [name, ph] = LIQUIDS[i]!,
    seen = dip.includes(name)
  const kind = ph < 7 ? 'asam' : ph > 7 ? 'basa' : 'netral'
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Celupkan indikator ke cairan yang netral.', ok: seen && ph === 7, why: 'Air murni ber-pH 7, tidak asam dan tidak basa.' },
        { ask: 'Cari cairan yang paling asam di meja ini.', ok: seen && i === 0, why: 'Makin kecil pH, makin asam. Air jeruk nipis sekitar pH 2.' },
        { ask: 'Cari cairan yang mengubah lakmus merah menjadi biru.', ok: seen && ph > 7, why: 'Basa mengubah lakmus merah menjadi biru.' },
      ]}
      board={
        <svg viewBox="-60 -44 120 92" className="size-full" role="img" aria-label="Uji pH">
          <path d="M-22-12V24Q-22 30-16 30H16Q22 30 22 24V-12" fill="none" stroke={C.ink} strokeWidth="1.6" />
          <path d="M-21 0H21V24Q21 29 16 29H-16Q-21 29-21 24z" fill={['#fcf4d6', '#f4f4f4', '#78350f', '#e5f6ff', '#f4f4f4', '#d0e2ff', '#defbe6'][i]} />
          <motion.g key={name + String(seen)} initial={{ y: seen ? -20 : 0 }} animate={{ y: seen ? 0 : -16 }}>
            <rect x="-3" y="-38" width="6" height="52" fill="#fff" stroke={C.grey} strokeWidth="0.5" />
            {seen && <rect x="-3" y="0" width="6" height="14" fill={PH[ph]} />}
          </motion.g>
          {PH.map((c, k) => (
            <g key={k} transform={`translate(${-52.5 + k * 7.5} 36)`}>
              <rect x="-3.6" width="7.2" height="6" fill={c} stroke={seen && k === ph ? C.ink : 'none'} strokeWidth="1.2" />
              <text y="10.5" fontSize="4" textAnchor="middle" fontWeight={seen && k === ph ? 700 : 400}>
                {k}
              </text>
            </g>
          ))}
        </svg>
      }
    >
      <Choice label="Cairan" value={i} options={LIQUIDS.map((l, k) => [k, l[0]] as const)} onChange={setI} />
      <Press
        disabled={seen}
        onPress={() => setDip([...dip, name])}
        className="t-answer min-h-[2.8em] border-2 border-line-strong bg-surface disabled:opacity-50"
      >
        Celupkan indikator
      </Press>
      <dl>
        <Fact name="pH" value={seen ? `sekitar ${ph}` : '?'} />
        <Fact name="Sifat" value={seen ? kind : '?'} />
        <Fact name="Lakmus merah" value={seen ? (ph > 7 ? 'menjadi biru' : 'tetap merah') : '?'} />
        <Fact name="Lakmus biru" value={seen ? (ph < 7 ? 'menjadi merah' : 'tetap biru') : '?'} />
      </dl>
      <p className="t-small text-muted-foreground">
        Nilai pH nyata bisa sedikit berbeda menurut merek dan kepekatannya. Jangan mencampur bahan pembersih di rumah.
      </p>
    </Lab>
  )
}

const THINGS = [
  ['Kayu', 0.6, C.wood],
  ['Es', 0.92, '#bae6ff'],
  ['Telur segar', 1.05, '#fed7aa'],
  ['Batu', 2.6, '#6f6f6f'],
  ['Besi', 7.9, '#393939'],
] as const
const FLUIDS = [
  ['Air', 1, C.water],
  ['Air garam pekat', 1.15, '#4589ff'],
  ['Minyak goreng', 0.92, '#fddc69'],
] as const
export function Density(p: LabProps) {
  const [i, setI] = useState(0),
    [vol, setVol] = useState(100),
    [f, setF] = useState(0)
  const [name, rho, c] = THINGS[i]!,
    [, rf, fc] = FLUIDS[f]!
  const state = near(rho, rf, 0.001) ? 'melayang' : rho < rf ? 'mengapung' : 'tenggelam'
  const s = Math.cbrt(vol) * 3.6,
    top = 0,
    bottom = 46,
    y = state === 'mengapung' ? top + s * (rho / rf) - s : state === 'melayang' ? 18 : bottom - s
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Buat telur segar mengapung.', ok: i === 2 && state === 'mengapung', why: 'Garam menaikkan massa jenis air sampai melebihi massa jenis telur.' },
        { ask: 'Cari benda dengan massa 260 g dan volume 100 cm³.', ok: i === 3 && vol === 100, why: 'Massa jenis batu ini 260 : 100 = 2,6 g/cm³.' },
        {
          ask: 'Buktikan bahwa kayu yang lebih besar tetap mengapung di air.',
          ok: i === 0 && f === 0 && vol >= 200,
          why: 'Mengapung ditentukan massa jenis, bukan besar bendanya.',
        },
      ]}
      board={
        <svg viewBox="-50 -26 100 76" className="size-full" role="img" aria-label={`${name} ${state}`}>
          <rect x="-38" y="0" width="76" height="46" fill={fc} />
          <path d="M-38-14V46H38V-14" fill="none" stroke={C.ink} strokeWidth="1.4" />
          <motion.rect
            key={`${i}-${f}`}
            x={-s / 2}
            width={s}
            height={s}
            rx={i === 2 ? s / 2 : 1}
            fill={c}
            stroke={C.ink}
            strokeWidth="0.6"
            initial={{ y: -24 }}
            animate={{ y }}
            transition={{ type: 'spring', stiffness: 60, damping: 9 }}
          />
        </svg>
      }
    >
      <Choice label="Benda" value={i} options={THINGS.map((x, k) => [k, x[0]] as const)} onChange={setI} />
      <Slider label="Volume" value={vol} min={50} max={300} step={50} unit="cm³" onChange={setVol} />
      <Choice label="Zat cair" value={f} options={FLUIDS.map((x, k) => [k, x[0]] as const)} onChange={setF} />
      <dl>
        <Fact name="Massa" value={`${say(rho * vol, 0)} g`} />
        <Fact name="Massa jenis benda" value={`${say(rho)} g/cm³`} />
        <Fact name="Massa jenis zat cair" value={`${say(rf)} g/cm³`} />
        <Fact name="Keadaan" value={state} />
      </dl>
    </Lab>
  )
}

export const temps = (c: number) => ({ R: c * 0.8, F: c * 1.8 + 32, K: c + 273 })
export function Thermometer(p: LabProps) {
  const [c, setC] = useState(25)
  const t = temps(c),
    all = [
      ['Celsius', '°C', c, 0, 100],
      ['Reamur', '°R', t.R, 0, 80],
      ['Fahrenheit', '°F', t.F, 32, 212],
      ['Kelvin', 'K', t.K, 273, 373],
    ] as const
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Tunjukkan titik lebur es.', ok: c === 0, why: 'Es melebur pada 0 °C, 0 °R, 32 °F, dan 273 K pada tekanan 1 atm.' },
        { ask: 'Tunjukkan suhu 40 °R.', ok: c === 50, why: 'Reamur empat per lima Celsius: 50 × 4 : 5 = 40.' },
        { ask: 'Tunjukkan suhu 86 °F.', ok: c === 30, why: '30 × 9 : 5 + 32 = 86.' },
      ]}
      board={
        <svg viewBox="0 -8 120 100" className="size-full" role="img" aria-label="Empat termometer">
          {all.map(([n, u, v, lo, hi], k) => (
            <g key={n} transform={`translate(${17 + k * 29} 0)`}>
              <rect x="-3" y="0" width="6" height="72" rx="3" fill="#fff" stroke={C.ink} strokeWidth="0.8" />
              <circle cy="76" r="6" fill={C.orange} stroke={C.ink} strokeWidth="0.8" />
              <motion.rect
                x="-1.4"
                width="2.8"
                fill={C.orange}
                initial={false}
                animate={{ y: 66 - ((c + 10) / 120) * 62, height: 8 + ((c + 10) / 120) * 62 }}
              />
              {[0, 50, 100].map((m) => (
                <g key={m}>
                  <path d={`M3 ${66 - ((m + 10) / 120) * 62}h2.5`} stroke={C.ink} strokeWidth="0.5" />
                  <text x="6.5" y={67 - ((m + 10) / 120) * 62} fontSize="3.6">
                    {lo + ((hi - lo) * m) / 100}
                  </text>
                </g>
              ))}
              <text y="-3" fontSize="4.2" textAnchor="middle">
                {n}
              </text>
              <text y="90" fontSize="5" fontWeight="600" textAnchor="middle">
                {say(v, 1)} {u}
              </text>
            </g>
          ))}
        </svg>
      }
    >
      <Slider label="Suhu" value={c} min={-10} max={110} step={5} unit="°C" onChange={setC} />
      <dl>
        <Fact name="Air pada tekanan 1 atm" value={c < 0 ? 'padat' : c === 0 ? 'melebur atau membeku' : c < 100 ? 'cair' : c === 100 ? 'mendidih' : 'gas'} />
      </dl>
      <p>R = 4/5 C. F = 9/5 C + 32. K = C + 273.</p>
    </Lab>
  )
}

const MIX: Record<string, [string, string]> = {
  '': ['#ffffff', 'putih'],
  m: ['#da1e28', 'merah'],
  k: ['#f1c21b', 'kuning'],
  b: ['#0f62fe', 'biru'],
  km: ['#ff832b', 'jingga'],
  bk: ['#16a34a', 'hijau'],
  bm: ['#8a3ffc', 'ungu'],
  bkm: ['#78350f', 'cokelat'],
}
export const mixOf = (s: string[]) => MIX[[...s].sort().join('')]!
export function ColorMix(p: LabProps) {
  const [s, setS] = useState<string[]>([]),
    [tone, setTone] = useState(0)
  const [hex, name] = mixOf(s)
  const flip = (k: string) => setS(s.includes(k) ? s.filter((x) => x !== k) : [...s, k])
  const shade = `color-mix(in srgb, ${hex} ${100 - Math.abs(tone) * 20}%, ${tone > 0 ? '#ffffff' : '#000000'})`
  const young = p.ifp.grades.every((g) => g < 2)
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Buat warna hijau.', ok: name === 'hijau', why: 'Hijau dari campuran biru dan kuning.' },
        { ask: 'Buat warna jingga.', ok: name === 'jingga', why: 'Jingga dari campuran merah dan kuning.' },
        { ask: 'Buat warna ungu.', ok: name === 'ungu', why: 'Ungu dari campuran merah dan biru.' },
        ...(young ? [] : [{ ask: 'Buat biru yang lebih muda.', ok: name === 'biru' && tone > 0, why: 'Menambah putih membuat warna lebih muda.' }]),
      ]}
      board={
        <div className="grid h-full grid-rows-[1fr_auto] gap-[1em] p-[1.4em]">
          <motion.div className="grid place-items-center border-2 border-line-strong" animate={{ backgroundColor: hex }}>
            <div className="size-full" style={{ background: shade }} />
          </motion.div>
          <div className="grid grid-cols-3 gap-[1em]">
            {[
              ['m', 'Merah'],
              ['k', 'Kuning'],
              ['b', 'Biru'],
            ].map(([k, n]) => (
              <Press
                key={k}
                aria-pressed={s.includes(k!)}
                onPress={() => flip(k!)}
                className={`flex min-h-[4em] items-center justify-center gap-[0.6em] border-2 text-[1.3em] font-medium ${s.includes(k!) ? 'border-ink bg-ink text-on-ink' : 'border-line-strong'}`}
              >
                <span className="size-[1.6em] rounded-full border-2 border-white" style={{ background: MIX[k!]![0] }} />
                {n}
              </Press>
            ))}
          </div>
        </div>
      }
    >
      <Slider
        label="Gelap ke terang"
        value={tone}
        min={-3}
        max={3}
        onChange={setTone}
        format={(v) => (v === 0 ? 'asli' : v > 0 ? `tambah putih ${v}` : `tambah hitam ${-v}`)}
      />
      <dl>
        <Fact name="Hasil" value={`${name}${tone > 0 ? ' muda' : tone < 0 ? ' tua' : ''}`} />
      </dl>
      <p className="t-small text-muted-foreground">Ini campuran warna cat. Campuran warna cahaya di layar hasilnya berbeda.</p>
    </Lab>
  )
}

export function Matter(p: LabProps) {
  const [c, setC] = useState(25),
    [box, setBox] = useState(100)
  const { still } = useMotion()
  const n = 48
  const pts = useRef(
    Array.from({ length: n }, (_, i) => ({ x: 8 + (i % 8) * 7.5, y: 40 - Math.floor(i / 8) * 7.5, vx: Math.sin(i * 7) * 12, vy: Math.cos(i * 5) * 12 })),
  )
  const [, draw] = useState(0)
  const state = c < 0 ? 'padat' : c < 100 ? 'cair' : 'gas'
  const home = useMemo(() => Array.from({ length: n }, (_, i) => ({ x: 22 + (i % 8) * 7.6, y: 44 - Math.floor(i / 8) * 7.6 })), [])
  const clock = useRef(0)
  useFrame((dt) => {
    clock.current += dt
    pts.current.forEach((q, i) => {
      if (state === 'padat') {
        const h = home[i]!,
          a = 0.3 + (c + 30) / 60
        q.x += (h.x + Math.sin(clock.current * 18 + i) * a - q.x) * 0.2
        q.y += (h.y + Math.cos(clock.current * 16 + i * 2) * a - q.y) * 0.2
        return
      }
      const sp = state === 'gas' ? 38 + c / 6 : 7 + c / 9,
        len = Math.hypot(q.vx, q.vy) || 1
      q.vx = (q.vx / len) * sp
      q.vy = (q.vy / len) * sp
      q.x += q.vx * dt
      q.y += q.vy * dt
      const right = state === 'gas' ? 100 * (box / 100) - 3 : 97,
        top = state === 'gas' ? 3 : 24
      if (q.x < 3 || q.x > right) {
        q.vx *= -1
        q.x = Math.max(3, Math.min(right, q.x))
      }
      if (q.y < top || q.y > 47) {
        q.vy *= -1
        q.y += (Math.max(top, Math.min(47, q.y)) - q.y) * 0.5
      }
      if (state === 'cair')
        pts.current.forEach((o, k) => {
          if (k <= i) return
          const dx = q.x - o.x,
            dy = q.y - o.y,
            d = Math.hypot(dx, dy) || 0.1
          if (d < 6) {
            const f = ((6 - d) / d) * 0.3
            q.x += dx * f
            q.y += dy * f
            o.x -= dx * f
            o.y -= dy * f
          }
        })
    })
    draw((v) => v + 1)
  }, !still)
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Buat susunan partikel teratur dan rapat.', ok: state === 'padat', why: 'Pada zat padat, partikel hanya bergetar di tempatnya.' },
        {
          ask: 'Buat zat yang volumenya tetap tetapi bentuknya mengikuti wadah.',
          ok: state === 'cair',
          why: 'Partikel zat cair berdekatan, tetapi bisa saling bergeser.',
        },
        {
          ask: 'Buat gas yang mengisi wadah separuh lebar.',
          ok: state === 'gas' && box === 50,
          why: 'Gas selalu mengisi seluruh wadah, jadi mudah dimampatkan.',
        },
      ]}
      board={
        <svg viewBox="-6 -6 112 64" className="size-full" role="img" aria-label={`Partikel air berwujud ${state}`}>
          <path d="M0-4V50H100V-4" fill="none" stroke={C.ink} strokeWidth="1.4" />
          {state === 'gas' && <path d={`M${box}-4V50`} stroke={C.ink} strokeWidth="1.8" />}
          {pts.current.map((q, i) => (
            <circle
              key={i}
              cx={still && state === 'padat' ? home[i]!.x : q.x}
              cy={still && state === 'padat' ? home[i]!.y : q.y}
              r="2.9"
              fill={state === 'padat' ? '#4589ff' : state === 'cair' ? C.blue : C.orange}
            />
          ))}
        </svg>
      }
    >
      <Slider label="Suhu air" value={c} min={-30} max={150} step={5} unit="°C" onChange={setC} />
      {state === 'gas' && <Slider label="Lebar wadah" value={box} min={50} max={100} step={10} unit="%" onChange={setBox} />}
      <dl>
        <Fact name="Wujud" value={state} />
        <Fact name="Jarak partikel" value={{ padat: 'sangat rapat', cair: 'rapat', gas: 'berjauhan' }[state]} />
        <Fact name="Gerak partikel" value={{ padat: 'bergetar di tempat', cair: 'saling bergeser', gas: 'bebas dan cepat' }[state]} />
      </dl>
      <p className="t-small text-muted-foreground">Titik lebur dan didih memakai tekanan 1 atm. Partikel digambar jauh lebih besar dari aslinya.</p>
    </Lab>
  )
}

/** A small model of who eats whom. Each rule says what more or less food does. */
export const web = (grass: number, hopper: number, frog: number, snake: number) => {
  const g = Math.max(0, grass * (1.35 - hopper / 140)),
    h = Math.max(0, hopper * (0.45 + g / 90) * (1.4 - frog / 125)),
    f = Math.max(0, frog * (0.45 + h / 90) * (1.4 - snake / 125)),
    s = Math.max(0, snake * (0.45 + f / 90))
  return [g, h, f, s].map((x) => Math.min(100, x)) as [number, number, number, number]
}
export function FoodWeb(p: LabProps) {
  const [v, setV] = useState<[number, number, number, number]>([50, 50, 50, 50])
  const after = web(...v),
    N = [
      ['Padi', 'riceplant', 'produsen'],
      ['Belalang', 'grasshopper', 'konsumen I'],
      ['Katak', 'frog', 'konsumen II'],
      ['Ular', 'snake', 'konsumen III'],
    ] as const satisfies readonly (readonly [string, PictureName, string])[]
  const trend = (i: number) => {
    const d = after[i]! - web(50, 50, 50, 50)[i]!
    return v[i] === 0 ? 'tidak ada' : d > 4 ? 'bertambah' : d < -4 ? 'berkurang' : 'tetap'
  }
  const set = (i: number) => (n: number) => setV(v.map((x, k) => (k === i ? n : x)) as typeof v)
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Hilangkan semua katak. Perhatikan belalang dan ular.',
          ok: v[2] === 0 && v[1] > 0 && v[3] > 0,
          why: 'Belalang bertambah karena pemangsanya hilang, ular berkurang karena kehilangan makanan.',
        },
        { ask: 'Kembalikan katak, lalu hilangkan padi.', ok: v[0] === 0 && v[2] > 0, why: 'Tanpa produsen, semua konsumen di atasnya ikut berkurang.' },
        {
          ask: 'Buat belalang bertambah tanpa menyentuh jumlah belalang.',
          ok: v[1] === 50 && trend(1) === 'bertambah',
          why: 'Belalang bertambah kalau makanannya banyak atau pemangsanya sedikit.',
        },
      ]}
      board={
        <div className="grid h-full grid-cols-4 items-end gap-[1em] p-[1.4em]">
          {N.map(([n, picture, role], i) => (
            <div key={n} className="flex h-full flex-col items-center justify-end gap-[0.4em]">
              <div className="flex min-h-0 w-full flex-1 items-end justify-center gap-[0.5em]">
                <span className="w-[30%] bg-line" style={{ height: `${v[i]}%` }} title="sekarang" />
                <motion.span className="w-[30%] bg-ink" initial={false} animate={{ height: `${after[i]}%` }} />
              </div>
              <Picture name={picture} className="size-[3.4em]" style={{ opacity: v[i] === 0 ? 0.2 : 1 }} />
              <b className="font-medium">{n}</b>
              <span className="t-small text-center text-muted-foreground">{role}</span>
              <span className="font-medium">{trend(i)}</span>
            </div>
          ))}
        </div>
      }
    >
      {N.map(([n], i) => (
        <Slider key={n} label={n} value={v[i]!} min={0} max={100} step={10} onChange={set(i)} />
      ))}
      <p>Batang abu-abu: jumlah awal. Batang hitam: perkiraan musim berikutnya.</p>
      <p>Padi → belalang → katak → ular. Panah menunjukkan arah aliran energi.</p>
      <p className="t-small text-muted-foreground">Model sederhana untuk melihat arah perubahan, bukan ramalan jumlah nyata.</p>
    </Lab>
  )
}
