import { useState } from 'react'
import { useMotion } from '../../lib/motion.tsx'
import { useFrame } from '../hooks.ts'
import { Tap } from '../press.tsx'
import { Act, Choice, Fact, Slider, say } from '../ui.tsx'
import type { LabProps } from './lab.tsx'
import { C, Lab, near } from './lab.tsx'

const NIGHT = '#161616'
export const PHASES = [
  'Bulan baru',
  'Sabit muda',
  'Perbani awal',
  'Bulan cembung awal',
  'Purnama',
  'Bulan cembung akhir',
  'Perbani akhir',
  'Sabit tua',
] as const
/** Day of the lunar month (0 to 29.5) to the phase name. */
export const phaseAt = (day: number) => PHASES[Math.round(((day / 29.53) * 360) / 45) % 8]!
/** Lit part of the disc as seen from the northern side, right side lit while waxing. */
function MoonDisc({ day, r }: { day: number; r: number }) {
  const a = (day / 29.53) * 2 * Math.PI,
    k = Math.cos(a),
    wax = a <= Math.PI
  return (
    <g>
      <circle r={r} fill="#393939" />
      <path d={`M0 ${-r}A${r} ${r} 0 0 ${wax ? 1 : 0} 0 ${r}A${Math.abs(k) * r} ${r} 0 0 ${(k > 0) === wax ? 0 : 1} 0 ${-r}`} fill="#fcf4d6" />
      <circle r={r} fill="none" stroke="#a8a8a8" strokeWidth="0.3" />
    </g>
  )
}
export function Moon(p: LabProps) {
  const [d, setD] = useState(3)
  const a = (d / 29.53) * 2 * Math.PI
  // The sun is on the right, so the new moon sits between it and the earth.
  const x = 26 * Math.cos(a),
    y = -26 * Math.sin(a),
    name = phaseAt(d)
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Atur supaya seluruh sisi Bulan yang terlihat dari Bumi terang.',
          ok: name === 'Purnama',
          why: 'Saat purnama, Bumi berada di antara Matahari dan Bulan.',
        },
        { ask: 'Tunjukkan Bulan baru.', ok: name === 'Bulan baru', why: 'Bulan berada searah Matahari, sisi terangnya membelakangi Bumi.' },
        {
          ask: 'Tunjukkan Bulan setengah terang sekitar seminggu setelah Bulan baru.',
          ok: name === 'Perbani awal',
          why: 'Perbani awal terjadi saat Bulan sudah menempuh seperempat putaran.',
        },
      ]}
      board={
        <svg viewBox="-60 -36 148 72" className="size-full bg-night" role="img" aria-label={`Posisi Bulan hari ke-${d}`}>
          {[-24, -12, 0, 12, 24].map((q) => (
            <path key={q} d={`M44 ${q}H37m2-1.5L37 ${q}l2 1.5`} stroke={C.sun} strokeWidth="0.7" fill="none" transform="translate(0 0)" />
          ))}
          <text x="41" y="-30" fontSize="3.4" fill="#f4f4f4" textAnchor="middle">
            Matahari
          </text>
          <circle r="26" fill="none" stroke="#525252" strokeWidth="0.4" strokeDasharray="1.5 1.5" />
          <circle r="7" fill="#001d6c" />
          <path d="M0-7A7 7 0 0 1 0 7z" fill="#4589ff" />
          <text y="11.5" fontSize="3.4" fill="#f4f4f4" textAnchor="middle">
            Bumi
          </text>
          <g transform={`translate(${x} ${y})`}>
            <circle r="3.6" fill="#393939" />
            <path d="M0-3.6A3.6 3.6 0 0 1 0 3.6z" fill="#fcf4d6" />
          </g>
          <g transform="translate(68 0)">
            <rect x="-19" y="-24" width="38" height="50" rx="2" fill={NIGHT} stroke="#525252" strokeWidth="0.4" />
            <MoonDisc day={d} r={14} />
            <text y="22" fontSize="3.6" fill="#f4f4f4" textAnchor="middle">
              Dilihat dari Bumi
            </text>
          </g>
        </svg>
      }
    >
      <Slider label="Hari ke" value={d} min={0} max={29} onChange={setD} />
      <dl>
        <Fact name="Fase" value={name} />
        <Fact name="Bagian terang" value={`${say(((1 - Math.cos(a)) / 2) * 100, 0)}%`} />
      </dl>
      <p className="t-small text-muted-foreground">Jarak dan ukuran tidak sesuai skala. Dari Indonesia yang dekat khatulistiwa, sabit bisa tampak rebah.</p>
    </Lab>
  )
}

const PLANETS = [
  ['Merkurius', 0.24, 0.39, 0, '#a8a8a8', 2],
  ['Venus', 0.62, 0.72, 0, '#d2a106', 3],
  ['Bumi', 1, 1, 1, '#4589ff', 3],
  ['Mars', 1.88, 1.52, 2, '#da1e28', 2.4],
  ['Jupiter', 11.9, 5.2, 95, '#d6a26a', 6],
  ['Saturnus', 29.4, 9.6, 146, '#e5c37a', 5],
  ['Uranus', 84, 19.2, 28, '#67e8f9', 4],
  ['Neptunus', 165, 30, 16, '#0f62fe', 4],
] as const
export function Planets(p: LabProps) {
  const [i, setI] = useState(2),
    [run, setRun] = useState(true),
    [t, setT] = useState(0),
    [age, setAge] = useState(12)
  const { still } = useMotion()
  useFrame((dt) => setT((x) => x + dt * 0.6), run && !still)
  const pl = PLANETS[i]!
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Pilih planet yang paling cepat mengelilingi Matahari.',
          ok: i === 0,
          why: 'Merkurius paling dekat dengan Matahari. Satu putarannya sekitar 88 hari.',
        },
        { ask: 'Pilih planet terbesar di tata surya.', ok: i === 4, why: 'Garis tengah Jupiter sekitar sebelas kali Bumi.' },
        { ask: 'Pilih planet tempat umur 12 tahun Bumi menjadi sekitar 6 tahun.', ok: i === 3, why: 'Satu tahun di Mars hampir dua kali satu tahun di Bumi.' },
      ]}
      board={
        <svg viewBox="-100 -62 200 124" className="size-full bg-night" role="group" aria-label="Tata surya">
          <circle r="7" fill={C.sun} />
          {PLANETS.map(([name, year, , , c, r], k) => {
            const R = 14 + k * 11.5,
              a = (t * 2) / Math.sqrt(year) / year ** 0.17 + k * 0.9,
              x = R * Math.cos(a),
              y = -R * 0.58 * Math.sin(a)
            return (
              <Tap as="g" key={name} onPress={() => setI(k)} style={{ cursor: 'pointer' }}>
                <ellipse rx={R} ry={R * 0.58} fill="none" stroke={k === i ? '#f4f4f4' : '#404040'} strokeWidth={k === i ? 0.6 : 0.3} />
                <g transform={`translate(${x} ${y})`}>
                  <circle r="7" fill="transparent" />
                  {name === 'Saturnus' && <ellipse rx="8.5" ry="2.4" fill="none" stroke="#e5c37a" strokeWidth="1" />}
                  <circle r={r} fill={c} />
                  {k === i && (
                    <text y={-r - 2} fontSize="4.5" fill="#f4f4f4" textAnchor="middle">
                      {name}
                    </text>
                  )}
                </g>
              </Tap>
            )
          })}
        </svg>
      }
    >
      <Choice label="Planet" value={i} options={PLANETS.map((x, k) => [k, x[0]] as const)} onChange={setI} />
      <Slider label="Umur di Bumi" value={age} min={5} max={60} unit="tahun" onChange={setAge} />
      <dl>
        <Fact name={`Umur di ${pl[0]}`} value={`${say(age / pl[1], 1)} tahun`} />
        <Fact name="Satu putaran" value={`${say(pl[1])} tahun Bumi`} />
        <Fact name="Jarak dari Matahari" value={`${say(pl[2])} kali Bumi`} />
      </dl>
      <Act quiet onPress={() => setRun(!run)}>
        {run ? 'Hentikan putaran' : 'Putar lagi'}
      </Act>
      <p className="t-small text-muted-foreground">Jarak, ukuran, dan kecepatan digambar supaya muat di layar, bukan sesuai skala.</p>
    </Lab>
  )
}

export function Eclipse(p: LabProps) {
  const [a, setA] = useState(90),
    [tilt, setTilt] = useState(false)
  const rad = (a * Math.PI) / 180,
    x = -28 + 24 * -Math.cos(rad),
    y = -24 * Math.sin(rad)
  const solar = !tilt && near(a, 180, 3),
    lunar = !tilt && (a <= 6 || a >= 354)
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Buat gerhana Matahari.', ok: solar, why: 'Bulan berada di antara Matahari dan Bumi, bayangannya jatuh di Bumi.' },
        { ask: 'Buat gerhana Bulan.', ok: lunar, why: 'Bumi berada di antara Matahari dan Bulan, jadi Bulan masuk ke bayangan Bumi.' },
        {
          ask: 'Tunjukkan Bulan purnama tanpa gerhana.',
          ok: tilt && (a <= 10 || a >= 350),
          why: 'Lintasan Bulan miring sekitar 5°, jadi bayangan Bumi sering meleset.',
        },
      ]}
      board={
        <svg viewBox="-88 -42 176 84" className="size-full bg-night" role="img" aria-label="Matahari, Bumi, dan Bulan">
          <circle cx="70" r="17" fill={C.sun} />
          <text x="70" y="24" fontSize="4.4" fill="#f4f4f4" textAnchor="middle">
            Matahari
          </text>
          <path d="M-28-8L-80-2V2L-28 8z" fill="#262626" />
          <path d="M-28-8L-80-14V14L-28 8z" fill="#262626" opacity="0.5" />
          {solar && <path d="M-4-3.4L-21-0.6V0.6L-4 3.4z" fill="#525252" />}
          <ellipse cx="-28" rx="24" ry="24" fill="none" stroke="#525252" strokeWidth="0.4" strokeDasharray="1.5 1.5" />
          <circle cx="-28" r="8" fill="#001d6c" />
          <path d="M-28-8A8 8 0 0 1-28 8z" fill="#4589ff" />
          {solar && <circle cx="-20.8" r="0.9" fill={NIGHT} />}
          <text x="-28" y="13.5" fontSize="4.4" fill="#f4f4f4" textAnchor="middle">
            Bumi
          </text>
          <g transform={`translate(${x} ${tilt ? y - 0 : y})`}>
            <circle r="3.4" fill={lunar ? '#9a3412' : '#fcf4d6'} />
            {!lunar && <path d="M0-3.4A3.4 3.4 0 0 0 0 3.4z" fill="#393939" />}
            {tilt && (a <= 10 || a >= 350) && (
              <text y="-5" fontSize="3.6" fill="#f4f4f4" textAnchor="middle">
                lewat di atas bayangan
              </text>
            )}
          </g>
        </svg>
      }
    >
      <Slider label="Posisi Bulan" value={a} min={0} max={357} step={3} unit="°" onChange={setA} />
      <Choice
        label="Lintasan Bulan"
        value={tilt ? 'miring' : 'sejajar'}
        options={[
          ['sejajar', 'Sejajar'],
          ['miring', 'Miring'],
        ]}
        onChange={(v) => setTilt(v === 'miring')}
      />
      <dl>
        <Fact name="Yang terjadi" value={solar ? 'gerhana Matahari' : lunar ? 'gerhana Bulan' : 'tidak ada gerhana'} />
      </dl>
      <p className="font-medium">Jangan melihat Matahari langsung, juga saat gerhana. Pakai kacamata gerhana khusus atau proyeksi lubang kecil.</p>
      <p className="t-small text-muted-foreground">Jarak dan ukuran tidak sesuai skala.</p>
    </Lab>
  )
}

const G = [
  ['Bumi', 9.8, '#4589ff'],
  ['Bulan', 1.6, '#a8a8a8'],
  ['Mars', 3.7, '#da1e28'],
  ['Jupiter', 24.8, '#d6a26a'],
  ['Saturnus', 10.4, '#e5c37a'],
] as const
export function Weight(p: LabProps) {
  const [m, setM] = useState(40),
    [i, setI] = useState(0)
  const [name, g, c] = G[i]!,
    jump = Math.min(46, (0.4 * 9.8 * 22) / g)
  const { still } = useMotion()
  const [t, setT] = useState(0)
  useFrame((dt) => setT((x) => x + dt), !still)
  const T = 2 * Math.sqrt((2 * (jump / 22)) / g),
    q = (t % (T + 0.5)) / T,
    y = still ? jump : q < 1 ? 4 * jump * q * (1 - q) : 0
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Cari tempat dengan berat benda paling kecil.', ok: i === 1, why: 'Gravitasi Bulan sekitar seperenam gravitasi Bumi.' },
        { ask: 'Buat berat 98 N di Bumi.', ok: i === 0 && m === 10, why: 'Berat sama dengan massa dikali percepatan gravitasi: 10 × 9,8.' },
        {
          ask: 'Dengan massa 40 kg, cari tempat yang beratnya lebih dari dua kali berat di Bumi.',
          ok: m === 40 && i === 3,
          why: 'Di Jupiter gravitasinya sekitar 24,8 m/s². Massanya tetap 40 kg.',
        },
      ]}
      board={
        <svg viewBox="-50 -62 100 80" className="size-full" role="img" aria-label={`Lompatan di ${name}`}>
          <rect x="-50" y="-62" width="100" height="62" fill={i === 1 ? '#161616' : C.pale} />
          <path d="M-50 0Q0-4 50 0V18H-50z" fill={c} />
          {[10, 20, 30, 40].map((h) => (
            <g key={h}>
              <path d={`M-42 ${-h - 2}h4`} stroke={i === 1 ? '#fff' : C.ink} strokeWidth="0.5" />
              <text x="-36" y={-h - 0.7} fontSize="3.4" fill={i === 1 ? '#fff' : C.ink}>
                {say(h / 22, 1)} m
              </text>
            </g>
          ))}
          <g transform={`translate(0 ${-2 - y})`}>
            <circle cy="-14" r="3.6" fill="#d9a066" />
            <rect x="-3" y="-10" width="6" height="7" rx="1.4" fill={C.blue} />
            <path d="M-1.5-3v3M1.5-3v3M-3-9l-3 4M3-9l3 4" stroke={i === 1 ? '#fff' : C.ink} strokeWidth="1.3" strokeLinecap="round" />
          </g>
        </svg>
      }
    >
      <Slider label="Massa" value={m} min={5} max={80} step={5} unit="kg" onChange={setM} />
      <Choice label="Tempat" value={i} options={G.map((x, k) => [k, x[0]] as const)} onChange={setI} />
      <dl>
        <Fact name="Berat" value={`${say(m * g, 0)} N`} />
        <Fact name="Gravitasi" value={`${say(g)} m/s²`} />
        <Fact name="Massa" value={`${m} kg, tetap`} />
      </dl>
      <p className="t-small text-muted-foreground">
        Lompatan dihitung dari lompatan 40 cm di Bumi dengan kecepatan awal yang sama. Jupiter dan Saturnus tidak punya permukaan padat, jadi ini hanya
        perbandingan.
      </p>
    </Lab>
  )
}
