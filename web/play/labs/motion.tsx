import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { useMotion } from '../../lib/motion.tsx'
import { useFrame } from '../hooks.ts'
import { tone } from '../tone.ts'
import { Act, Choice, Fact, Slider, say } from '../ui.tsx'
import type { LabProps } from './lab.tsx'
import { C, Lab, near } from './lab.tsx'

/** Same launch and landing height, no air drag. */
export const throwAt = (v: number, deg: number, g = 9.8) => {
  const a = (deg * Math.PI) / 180
  return { range: (v * v * Math.sin(2 * a)) / g, height: (v * Math.sin(a)) ** 2 / (2 * g), time: (2 * v * Math.sin(a)) / g }
}
export function Projectile(p: LabProps) {
  const [v, setV] = useState(20),
    [deg, setDeg] = useState(30)
  const { still } = useMotion()
  const [t, setT] = useState<number | null>(null)
  const [old, setOld] = useState<[number, number][]>([])
  const r = throwAt(v, deg),
    a = (deg * Math.PI) / 180
  useFrame((dt) => setT((x) => (x === null ? x : Math.min(r.time, x + dt * 1.2))), t !== null && t < r.time)
  const path = (v1: number, d1: number, upto = Infinity) => {
    const q = throwAt(v1, d1),
      b = (d1 * Math.PI) / 180,
      end = Math.min(q.time, upto)
    return Array.from({ length: 41 }, (_, i) => {
      const s = (end * i) / 40
      return `${(v1 * Math.cos(b) * s).toFixed(2)},${(-(v1 * Math.sin(b) * s - 4.9 * s * s)).toFixed(2)}`
    }).join(' ')
  }
  const s = t ?? 0,
    x = v * Math.cos(a) * s,
    y = Math.max(0, v * Math.sin(a) * s - 4.9 * s * s)
  const set = (f: () => void) => {
    f()
    setT(null)
  }
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Dengan kelajuan 20 m/s, cari sudut yang membuat bola jatuh paling jauh.',
          ok: v === 20 && deg === 45,
          why: 'Pada tanah datar tanpa hambatan udara, sudut 45° memberi jarak terjauh.',
        },
        { ask: 'Jatuhkan bola pada jarak 50 m, boleh meleset 1 m.', ok: near(r.range, 50, 1), why: 'Jarak bergantung pada kuadrat kelajuan dan sudutnya.' },
        { ask: 'Cari sudut selain 30° yang jaraknya sama dengan sudut 30°.', ok: deg === 60, why: 'Sudut 30° dan 60° berjumlah 90°, jadi jaraknya sama.' },
      ]}
      board={
        <svg viewBox="-6 -48 100 56" className="size-full" role="img" aria-label="Lintasan bola">
          <rect x="-6" width="100" height="8" fill={C.pale} />
          <path d="M-6 0H94" stroke={C.ink} strokeWidth="0.4" />
          {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((m) => (
            <g key={m}>
              <path d={`M${m} 0v1.2`} stroke={C.ink} strokeWidth="0.3" />
              <text x={m} y="4" fontSize="2.4" textAnchor="middle">
                {m}
              </text>
            </g>
          ))}
          <text x="93" y="7" fontSize="2.2" textAnchor="end">
            meter
          </text>
          {old.map(([v1, d1], i) => (
            <polyline key={i} points={path(v1, d1)} fill="none" stroke={C.soft} strokeWidth="0.5" />
          ))}
          <polyline points={path(v, deg, t ?? (still ? Infinity : 0))} fill="none" stroke={C.blue} strokeWidth="0.7" strokeDasharray="1.5 1" />
          <g transform={`rotate(${-deg})`}>
            <rect x="-1.8" y="-1.6" width="8" height="3.2" rx="1" fill={C.ink} />
          </g>
          <circle r="2.2" fill={C.grey} />
          {t !== null && <circle cx={x} cy={-y - 0.6} r="1.4" fill={C.orange} />}
        </svg>
      }
    >
      <Slider label="Kelajuan awal" value={v} min={10} max={29} unit="m/s" onChange={(n) => set(() => setV(n))} />
      <Slider label="Sudut" value={deg} min={10} max={80} step={5} unit="°" onChange={(n) => set(() => setDeg(n))} />
      <Act
        quiet
        onPress={() => {
          setOld([...old, [v, deg] as [number, number]].slice(-4))
          setT(still ? r.time : 0)
        }}
      >
        Tembakkan
      </Act>
      <dl>
        <Fact name="Jarak" value={`${say(r.range, 1)} m`} />
        <Fact name="Tinggi terbesar" value={`${say(r.height, 1)} m`} />
        <Fact name="Lama di udara" value={`${say(r.time, 1)} s`} />
      </dl>
    </Lab>
  )
}

export const period = (len: number, g: number) => 2 * Math.PI * Math.sqrt(len / g)
export function Pendulum(p: LabProps) {
  const [len, setLen] = useState(1),
    [mass, setMass] = useState(100),
    [g, setG] = useState(9.8)
  const { still } = useMotion()
  const [t, setT] = useState(0)
  useFrame((dt) => setT((x) => x + dt), !still)
  const T = period(len, g),
    a = 0.35 * Math.cos((2 * Math.PI * t) / T),
    l = len * 34
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Di Bumi, buat ayunan dengan periode sekitar 2 sekon.',
          ok: g === 9.8 && near(T, 2, 0.06),
          why: 'Tali sepanjang 1 m di Bumi berayun bolak-balik sekitar 2 sekon.',
        },
        {
          ask: 'Buat periodenya dua kali periode tali 0,5 m di Bumi.',
          ok: g === 9.8 && near(len, 2, 0.01),
          why: 'Panjang tali menjadi empat kali supaya periodenya dua kali.',
        },
        {
          ask: 'Dengan tali 1 m, buat ayunan yang paling lambat.',
          ok: near(len, 1, 0.01) && g === 1.6,
          why: 'Gravitasi di Bulan lebih kecil, jadi ayunannya lebih lambat. Massa beban tidak mengubah periodenya.',
        },
      ]}
      board={
        <svg viewBox="-50 -8 100 96" className="size-full" role="img" aria-label="Ayunan sederhana">
          <path d="M-30 0H30" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M0 0V84" stroke={C.soft} strokeWidth="0.5" strokeDasharray="2 2" />
          <g transform={`rotate(${(a * 180) / Math.PI})`}>
            <path d={`M0 0V${l}`} stroke={C.ink} strokeWidth="0.7" />
            <circle cy={l} r={2.5 + Math.sqrt(mass) / 5} fill={C.blue} />
          </g>
          <text x="-46" y="84" fontSize="5">
            {say(t % 60, 1)} s
          </text>
        </svg>
      }
    >
      <Slider label="Panjang tali" value={len} min={0.25} max={2} step={0.05} unit="m" onChange={setLen} />
      <Slider label="Massa beban" value={mass} min={50} max={500} step={50} unit="g" onChange={setMass} />
      <Choice
        label="Tempat"
        value={g}
        options={[
          [9.8, 'Bumi'],
          [1.6, 'Bulan'],
          [3.7, 'Mars'],
        ]}
        onChange={setG}
      />
      <dl>
        <Fact name="Periode" value={`${say(T)} s`} />
        <Fact name="Frekuensi" value={`${say(1 / T)} Hz`} />
      </dl>
    </Lab>
  )
}

export function Lever(p: LabProps) {
  const [w1, setW1] = useState(6),
    [d1, setD1] = useState(2),
    [w2, setW2] = useState(2),
    [d2, setD2] = useState(3)
  const m1 = w1 * d1,
    m2 = w2 * d2,
    tilt = Math.max(-12, Math.min(12, (m2 - m1) * 1.2))
  const box = (w: number, x: number, c: string) => (
    <g transform={`translate(${x} -1.5)`}>
      <rect x={-3 - w * 0.35} y={-6 - w * 0.7} width={6 + w * 0.7} height={6 + w * 0.7} rx="1" fill={c} />
      <text y={-2 - w * 0.35} fontSize="4" textAnchor="middle" fill="#fff" fontWeight="600">
        {w} N
      </text>
    </g>
  )
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Seimbangkan beban 6 N di jarak 2 m dengan kuasa 3 N.',
          ok: w1 === 6 && d1 === 2 && w2 === 3 && d2 === 4,
          why: '6 × 2 = 3 × 4. Lengan kuasa dua kali lebih panjang, gayanya setengahnya.',
        },
        {
          ask: 'Seimbangkan beban 8 N dengan kuasa hanya 2 N.',
          ok: w1 === 8 && w2 === 2 && m1 === m2,
          why: 'Lengan kuasa harus empat kali lengan beban, jadi keuntungan mekaniknya 4.',
        },
        {
          ask: 'Buat tuas seimbang dengan kedua jarak berbeda.',
          ok: m1 === m2 && d1 !== d2,
          why: 'Tuas seimbang kalau gaya dikali lengannya sama di kedua sisi.',
        },
      ]}
      board={
        <svg viewBox="-60 -45 120 80" className="size-full" role="img" aria-label="Tuas">
          <path d="M0 0-9 22H9z" fill={C.ink} />
          <path d="M-55 22H55" stroke={C.ink} strokeWidth="1" />
          <motion.g
            initial={false}
            animate={{ rotate: tilt }}
            style={{ transformOrigin: '0px 0px' }}
            transition={{ type: 'spring', stiffness: 80, damping: 10 }}
          >
            <rect x="-52" y="-1.5" width="104" height="3" rx="1.5" fill={C.wood} />
            <rect x="-52" y="-0.01" width="104" height="0.02" fill="none" />
            {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((i) => (
              <g key={i}>
                <path d={`M${i * 10}-1.5v3`} stroke={C.ink} strokeWidth="0.5" />
                <text x={i * 10} y="7" fontSize="3.6" textAnchor="middle">
                  {Math.abs(i)}
                </text>
              </g>
            ))}
            {box(w1, -d1 * 10, C.orange)}
            {box(w2, d2 * 10, C.blue)}
          </motion.g>
        </svg>
      }
    >
      <Slider label="Beban" value={w1} min={1} max={10} unit="N" onChange={setW1} />
      <Slider label="Lengan beban" value={d1} min={1} max={5} unit="m" onChange={setD1} />
      <Slider label="Kuasa" value={w2} min={1} max={10} unit="N" onChange={setW2} />
      <Slider label="Lengan kuasa" value={d2} min={1} max={5} unit="m" onChange={setD2} />
      <dl>
        <Fact name="Beban × lengan" value={`${m1} N m`} />
        <Fact name="Kuasa × lengan" value={`${m2} N m`} />
        <Fact name="Keuntungan mekanik" value={say(d2 / d1)} />
      </dl>
    </Lab>
  )
}

export function Spring(p: LabProps) {
  const [k, setK] = useState(100),
    [f, setF] = useState(10),
    [mode, setMode] = useState<'satu' | 'seri' | 'paralel'>('satu')
  const kt = mode === 'seri' ? k / 2 : mode === 'paralel' ? k * 2 : k,
    x = f / kt,
    cm = x * 100
  const coil = (cx: number, y0: number, len: number) => {
    const n = 9
    return (
      <polyline
        points={[
          `${cx},${y0}`,
          ...Array.from({ length: n * 2 }, (_, i) => `${cx + (i % 2 ? 4 : -4)},${y0 + (len * (i + 0.5)) / (n * 2)}`),
          `${cx},${y0 + len}`,
        ].join(' ')}
        fill="none"
        stroke={C.ink}
        strokeWidth="1"
        strokeLinejoin="round"
      />
    )
  }
  const L = 26 + cm * 0.9,
    half = L / 2
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Dengan satu pegas 100 N/m, buat pertambahan panjang 20 cm.',
          ok: mode === 'satu' && k === 100 && f === 20,
          why: 'x = F : k = 20 : 100 = 0,2 m.',
        },
        {
          ask: 'Dengan gaya 20 N, cari susunan pegas 100 N/m yang pertambahannya hanya 10 cm.',
          ok: mode === 'paralel' && k === 100 && f === 20,
          why: 'Dua pegas sejajar menjadi dua kali lebih kaku.',
        },
        {
          ask: 'Buat pertambahan panjang 40 cm dengan pegas 100 N/m.',
          ok: k === 100 && near(cm, 40, 0.1),
          why: 'Pegas seri lebih mudah meregang karena konstantanya mengecil.',
        },
      ]}
      board={
        <svg viewBox="-50 -4 100 106" className="size-full" role="img" aria-label="Pegas dengan beban">
          <path d="M-24 0H24" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
          {mode === 'paralel' ? (
            <>
              {coil(-9, 0, L)}
              {coil(9, 0, L)}
              <path d={`M-11 ${L}H11`} stroke={C.ink} strokeWidth="1.5" />
            </>
          ) : mode === 'seri' ? (
            <>
              {coil(0, 0, half)}
              <circle cy={half} r="1.3" />
              {coil(0, half, half)}
            </>
          ) : (
            coil(0, 0, L)
          )}
          <rect x="-8" y={L} width="16" height="12" rx="1.5" fill={C.blue} />
          <text y={L + 7.7} fontSize="4.5" textAnchor="middle" fill="#fff" fontWeight="600">
            {f} N
          </text>
          <path d={`M28 26H36M28 ${L}H36M32 26V${L}`} stroke={C.orange} strokeWidth="0.7" />
          <text x="37" y={(26 + L) / 2 + 1.5} fontSize="4.2" fill={C.orange}>
            {say(cm, 1)} cm
          </text>
        </svg>
      }
    >
      <Slider label="Gaya" value={f} min={0} max={30} step={5} unit="N" onChange={setF} />
      <Slider label="Konstanta tiap pegas" value={k} min={75} max={300} step={25} unit="N/m" onChange={setK} />
      <Choice
        label="Susunan"
        value={mode}
        options={[
          ['satu', 'Satu'],
          ['seri', 'Seri'],
          ['paralel', 'Paralel'],
        ]}
        onChange={setMode}
      />
      <dl>
        <Fact name="Konstanta gabungan" value={`${say(kt)} N/m`} />
        <Fact name="Pertambahan panjang" value={`${say(cm, 1)} cm`} />
      </dl>
    </Lab>
  )
}

/** Friction pushes back up to its limit, so a small push moves nothing. */
export const net = (right: number, left: number, m: number, mu: number) => {
  const push = right - left,
    lim = mu * m * 10
  return Math.abs(push) <= lim ? 0 : push - Math.sign(push) * lim
}
export function Force(p: LabProps) {
  const junior = p.ifp.grades.every((g) => g < 6) || p.ifp.grades.includes(4)
  const [a, setA] = useState(20),
    [b, setB] = useState(20),
    [m, setM] = useState(5),
    [mu, setMu] = useState(0)
  const { still } = useMotion()
  const [run, setRun] = useState(false)
  const pos = useRef({ x: 0, v: 0 })
  const [x, setX] = useState(0)
  const f = net(a, b, m, mu),
    acc = f / m
  useFrame((dt) => {
    pos.current.v += acc * dt * 2
    pos.current.x += pos.current.v * dt * 2
    if (Math.abs(pos.current.x) > 42) setRun(false)
    setX(Math.max(-42, Math.min(42, pos.current.x)))
  }, run && !still)
  const reset = (go: boolean) => {
    pos.current = { x: 0, v: 0 }
    setX(0)
    setRun(go)
  }
  const on = (s: (n: number) => void) => (n: number) => {
    reset(false)
    s(n)
  }
  const h = 8 + m * 0.8
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Buat kotak tetap diam walau didorong dari dua sisi di lantai es.',
          ok: mu === 0 && a === b && a > 0,
          why: 'Dua gaya sama besar dan berlawanan arah menghasilkan resultan nol.',
        },
        ...(junior
          ? [
              { ask: 'Buat kotak bergerak ke kanan.', ok: f > 0, why: 'Kotak bergerak ke arah gaya yang lebih besar.' },
              {
                ask: 'Di lantai kasar, dorong ke kanan tetapi kotak tetap diam.',
                ok: mu > 0 && a > b && f === 0,
                why: 'Gaya gesek melawan dorongan, jadi dorongan kecil belum cukup.',
              },
            ]
          : [
              { ask: 'Buat percepatan 4 m/s² ke kanan.', ok: near(acc, 4, 0.01), why: 'Percepatan sama dengan resultan gaya dibagi massa.' },
              {
                ask: 'Di lantai kasar, dorong ke kanan tetapi kotak tetap diam.',
                ok: mu > 0 && a > b && f === 0,
                why: 'Dorongan belum melewati gaya gesek terbesar, jadi resultannya nol.',
              },
            ]),
      ]}
      board={
        <svg viewBox="-60 -40 120 62" className="size-full" role="img" aria-label="Kotak yang didorong dari dua sisi">
          <rect x="-60" y="0" width="120" height="22" fill={mu === 0 ? '#d0e2ff' : mu < 0.3 ? C.pale : '#d6c3a3'} />
          <path d="M-60 0H60" stroke={C.ink} strokeWidth="0.6" />
          {[-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50].map((i) => (
            <path key={i} d={`M${i} 0v2.5`} stroke={C.ink} strokeWidth="0.4" />
          ))}
          <g transform={`translate(${x} 0)`}>
            <rect x={-h / 2} y={-h} width={h} height={h} rx="1" fill={C.wood} stroke={C.ink} strokeWidth="0.6" />
            <text y={-h / 2 + 1.4} fontSize="4" textAnchor="middle" fontWeight="600">
              {m} kg
            </text>
            {a > 0 && (
              <g stroke={C.blue} fill={C.blue}>
                <path d={`M${-h / 2 - 2 - a / 3} ${-h * 0.6}H${-h / 2 - 3}`} strokeWidth="1.8" />
                <path d={`M${-h / 2 - 0.5} ${-h * 0.6}l-3.5-2v4z`} stroke="none" />
                <text x={-h / 2 - 2 - a / 6} y={-h * 0.6 - 2.5} fontSize="3.6" textAnchor="middle" stroke="none">
                  {a} N
                </text>
              </g>
            )}
            {b > 0 && (
              <g stroke={C.orange} fill={C.orange}>
                <path d={`M${h / 2 + 2 + b / 3} ${-h * 0.6}H${h / 2 + 3}`} strokeWidth="1.8" />
                <path d={`M${h / 2 + 0.5} ${-h * 0.6}l3.5-2v4z`} stroke="none" />
                <text x={h / 2 + 2 + b / 6} y={-h * 0.6 - 2.5} fontSize="3.6" textAnchor="middle" stroke="none">
                  {b} N
                </text>
              </g>
            )}
          </g>
        </svg>
      }
    >
      <Slider label="Dorongan ke kanan" value={a} min={0} max={60} step={5} unit="N" onChange={on(setA)} />
      <Slider label="Dorongan ke kiri" value={b} min={0} max={60} step={5} unit="N" onChange={on(setB)} />
      <Slider label="Massa" value={m} min={1} max={10} unit="kg" onChange={on(setM)} />
      <Choice
        label="Lantai"
        value={mu}
        options={[
          [0, 'Es'],
          [0.2, 'Kayu'],
          [0.4, 'Kasar'],
        ]}
        onChange={on(setMu)}
      />
      <Act quiet onPress={() => reset(!run)}>
        {run ? 'Kembali ke tengah' : 'Lepaskan'}
      </Act>
      <dl>
        <Fact name="Resultan gaya" value={f === 0 ? '0 N' : `${say(Math.abs(f))} N ke ${f > 0 ? 'kanan' : 'kiri'}`} />
        {!junior && <Fact name="Percepatan" value={`${say(Math.abs(acc))} m/s²`} />}
      </dl>
      <p className="t-small text-muted-foreground">Model ini memakai gravitasi 10 m/s² dan gesekan diam sama besar dengan gesekan bergerak.</p>
    </Lab>
  )
}

export function Pressure(p: LabProps) {
  const [mode, setMode] = useState<'padat' | 'cair'>('padat')
  const [f, setF] = useState(100),
    [area, setArea] = useState(50),
    [depth, setDepth] = useState(1),
    [rho, setRho] = useState(1000)
  const solid = f / (area / 10000),
    liquid = rho * 10 * depth
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Dengan gaya 100 N, buat tekanan 10.000 Pa pada zat padat.',
          ok: mode === 'padat' && f === 100 && area === 100,
          why: '100 N dibagi 0,01 m² sama dengan 10.000 Pa.',
        },
        {
          ask: 'Perkecil tekanan setengahnya tanpa mengubah gaya 100 N.',
          ok: mode === 'padat' && f === 100 && area === 200,
          why: 'Luas alas dua kali membuat tekanan setengahnya, seperti telapak kaki bebek di lumpur.',
        },
        {
          ask: 'Di dalam air, buat tekanan 30.000 Pa.',
          ok: mode === 'cair' && rho === 1000 && depth === 3,
          why: 'Tekanan zat cair naik sesuai kedalaman: 1.000 × 10 × 3.',
        },
      ]}
      board={
        mode === 'padat' ? (
          <svg viewBox="-50 -55 100 80" className="size-full" role="img" aria-label="Balok menekan alas empuk">
            {(() => {
              const w = Math.sqrt(area) * 2.6,
                sink = Math.min(14, solid / 4000)
              return (
                <>
                  <path
                    d={`M-50 0H${-w / 2 - 4}Q${-w / 2} 0 ${-w / 2} ${sink}H${w / 2}Q${w / 2} 0 ${w / 2 + 4} 0H50V25H-50z`}
                    fill="#d6c3a3"
                    stroke={C.ink}
                    strokeWidth="0.5"
                  />
                  <rect x={-w / 2} y={sink - 22} width={w} height="22" fill={C.blue} />
                  <path d={`M0 ${sink - 24 - f / 12}V${sink - 27}`} stroke={C.orange} strokeWidth="2" />
                  <path d={`M0 ${sink - 22.5}l-3-5h6z`} fill={C.orange} />
                  <text x="4" y={sink - 28} fontSize="5" fill={C.orange}>
                    {f} N
                  </text>
                </>
              )
            })()}
          </svg>
        ) : (
          <svg viewBox="-50 -8 100 80" className="size-full" role="img" aria-label="Penyelam di dalam zat cair">
            <rect x="-40" y="0" width="80" height="68" fill={rho === 1000 ? C.water : rho > 1000 ? '#4589ff' : '#fddc69'} />
            <path d="M-40-6V68H40V-6" fill="none" stroke={C.ink} strokeWidth="1.2" />
            {[1, 2, 3, 4, 5].map((d) => (
              <g key={d}>
                <path d={`M-40 ${d * 13}h5`} stroke={C.ink} strokeWidth="0.6" />
                <text x="-33" y={d * 13 + 1.5} fontSize="4">
                  {d} m
                </text>
              </g>
            ))}
            <motion.g initial={false} animate={{ y: depth * 13 }}>
              <circle r="5" fill={C.ink} />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <path
                  key={a}
                  transform={`rotate(${a})`}
                  d={`M${7 + liquid / 5000} 0H7.5M6.5 0l2.5-1.5v3z`}
                  stroke={C.orange}
                  fill={C.orange}
                  strokeWidth="0.9"
                />
              ))}
            </motion.g>
          </svg>
        )
      }
    >
      <Choice
        label="Zat"
        value={mode}
        options={[
          ['padat', 'Padat'],
          ['cair', 'Cair'],
        ]}
        onChange={setMode}
      />
      {mode === 'padat' ? (
        <>
          <Slider label="Gaya tekan" value={f} min={20} max={200} step={20} unit="N" onChange={setF} />
          <Slider label="Luas alas" value={area} min={25} max={300} step={25} unit="cm²" onChange={setArea} />
        </>
      ) : (
        <>
          <Slider label="Kedalaman" value={depth} min={0} max={5} step={0.5} unit="m" onChange={setDepth} />
          <Choice
            label="Zat cair"
            value={rho}
            options={[
              [800, 'Minyak'],
              [1000, 'Air'],
              [1030, 'Air laut'],
            ]}
            onChange={setRho}
          />
        </>
      )}
      <dl>
        <Fact name="Tekanan" value={`${say(mode === 'padat' ? solid : liquid, 0)} Pa`} />
      </dl>
    </Lab>
  )
}

export function Sound(p: LabProps) {
  const [f, setF] = useState(440),
    [amp, setAmp] = useState(5)
  const { still } = useMotion()
  const [t, setT] = useState(0)
  useFrame((dt) => setT((x) => x + dt), !still)
  const waves = f / 110,
    y = (x: number) => -Math.sin((x / 100) * Math.PI * 2 * waves - t * 5) * amp * 2.6
  const kind = f < 20 ? 'infrasonik' : f > 20000 ? 'ultrasonik' : 'audiosonik'
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Buat nada yang lebih tinggi dari 440 Hz.',
          ok: f > 440 && f <= 1200,
          why: 'Frekuensi lebih besar terdengar lebih tinggi. Gelombangnya lebih rapat.',
        },
        {
          ask: 'Buat bunyi yang nadanya 440 Hz tetapi lebih keras dari amplitudo 5.',
          ok: f === 440 && amp > 5,
          why: 'Amplitudo mengatur keras lemahnya bunyi, bukan tinggi nadanya.',
        },
        {
          ask: 'Buat gelombang dengan jarak antarpuncak dua kali lebih panjang dari 440 Hz.',
          ok: f === 220,
          why: 'Setengah frekuensi berarti panjang gelombangnya dua kali, kalau cepat rambatnya sama.',
        },
      ]}
      board={
        <svg viewBox="0 -32 100 70" className="size-full" role="img" aria-label="Gelombang bunyi">
          <path d="M0 0H100" stroke={C.soft} strokeWidth="0.4" />
          <polyline points={Array.from({ length: 201 }, (_, i) => `${i / 2},${y(i / 2).toFixed(2)}`).join(' ')} fill="none" stroke={C.blue} strokeWidth="1" />
          {Array.from({ length: 90 }, (_, i) => {
            const x = (i / 90) * 100
            return <path key={i} d={`M${x + Math.sin((x / 100) * Math.PI * 2 * waves - t * 5) * amp * 0.18} 29v7`} stroke={C.ink} strokeWidth="0.35" />
          })}
          <text x="1" y="27.5" fontSize="3" fill="#525252">
            rapatan dan renggangan udara
          </text>
        </svg>
      }
    >
      <Slider label="Frekuensi" value={f} min={110} max={1100} step={110} unit="Hz" onChange={setF} />
      <Slider label="Amplitudo" value={amp} min={1} max={10} onChange={setAmp} />
      <Act quiet onPress={() => tone(f, 0.8, 'sine')}>
        Bunyikan nada
      </Act>
      <dl>
        <Fact name="Panjang gelombang di udara" value={`${say(340 / f)} m`} />
        <Fact name="Periode" value={`${say(1000 / f)} ms`} />
        <Fact name="Jenis" value={kind} />
      </dl>
      <p className="t-small text-muted-foreground">Cepat rambat bunyi di udara dihitung 340 m/s. Nadanya boleh dilewati, gambarnya sudah cukup untuk misi.</p>
    </Lab>
  )
}

/** Signed distances: focus and image are positive in front of the mirror. */
export const image = (s: number, f: number) => {
  if (!Number.isFinite(f)) return { v: -s, m: 1 }
  const v = s === f ? Infinity : (s * f) / (s - f)
  return { v, m: -v / s }
}
export function Mirror(p: LabProps) {
  const [kind, setKind] = useState<'datar' | 'cekung' | 'cembung'>('datar'),
    [s, setS] = useState(30)
  const f = kind === 'datar' ? Infinity : kind === 'cekung' ? 20 : -20
  const { v, m } = image(s, f),
    h = 9,
    real = v > 0 && Number.isFinite(v)
  const shown = Number.isFinite(v) && Math.abs(v) <= 100
  const arrow = (x: number, y: number, c: string, dash?: boolean) => (
    <g stroke={c} fill={c}>
      <path d={`M${x} 0V${-y}`} strokeWidth="1.2" {...(dash ? { strokeDasharray: '2 1.2' } : {})} />
      <path d={`M${x} ${-y - Math.sign(y) * 2}l-1.6 ${Math.sign(y) * 2.6}h3.2z`} stroke="none" />
    </g>
  )
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Buat bayangan yang sama besar dan tegak.', ok: kind === 'datar', why: 'Cermin datar memberi bayangan maya, tegak, dan sama besar.' },
        { ask: 'Buat bayangan nyata dan diperbesar.', ok: real && Math.abs(m) > 1, why: 'Benda di antara titik fokus dan pusat kelengkungan cermin cekung.' },
        {
          ask: 'Buat bayangan yang tegak dan lebih kecil, seperti pada kaca spion.',
          ok: kind === 'cembung',
          why: 'Cermin cembung memperkecil bayangan, jadi pandangannya lebih luas.',
        },
      ]}
      board={
        <svg viewBox="-104 -40 164 80" className="size-full" role="img" aria-label="Benda dan bayangan di cermin">
          <rect x="0" y="-40" width="60" height="80" fill={C.pale} />
          <path d="M-104 0H60" stroke={C.grey} strokeWidth="0.4" />
          <path d={kind === 'datar' ? 'M0-32V32' : kind === 'cekung' ? 'M-6-32Q6 0-6 32' : 'M6-32Q-6 0 6 32'} fill="none" stroke={C.ink} strokeWidth="1.8" />
          {kind !== 'datar' &&
            [1, 2].map((k) => (
              <g key={k}>
                <circle cx={-f * k} r="1" fill={C.ink} />
                <text x={-f * k} y="6" fontSize="4" textAnchor="middle">
                  {k === 1 ? 'F' : 'M'}
                </text>
              </g>
            ))}
          <path d={`M${-s} ${-h}H0`} stroke={C.sun} strokeWidth="0.6" />
          <path d={`M${-s} ${-h}L0 0`} stroke={C.sun} strokeWidth="0.6" />
          {shown && (
            <>
              <path d={`M0 ${-h}L${-v} ${-h * m}`} stroke={C.sun} strokeWidth="0.6" {...(real ? {} : { strokeDasharray: '1.5 1.5' })} />
              <path d={`M0 0L${-v} ${-h * m}`} stroke={C.sun} strokeWidth="0.6" {...(real ? {} : { strokeDasharray: '1.5 1.5' })} />
            </>
          )}
          {arrow(-s, h, C.blue)}
          {shown && arrow(-v, h * m, C.orange, !real)}
        </svg>
      }
    >
      <Choice
        label="Cermin"
        value={kind}
        options={[
          ['datar', 'Datar'],
          ['cekung', 'Cekung'],
          ['cembung', 'Cembung'],
        ]}
        onChange={setKind}
      />
      <Slider label="Jarak benda" value={s} min={10} max={60} step={5} unit="cm" onChange={setS} />
      <dl>
        <Fact name="Jarak fokus" value={kind === 'datar' ? 'tak hingga' : `${say(f)} cm`} />
        <Fact name="Jarak bayangan" value={Number.isFinite(v) ? `${say(v, 1)} cm` : 'tak hingga'} />
        <Fact
          name="Sifat"
          value={
            !Number.isFinite(v)
              ? 'tidak terbentuk'
              : `${real ? 'nyata' : 'maya'}, ${m > 0 ? 'tegak' : 'terbalik'}, ${near(Math.abs(m), 1, 0.01) ? 'sama besar' : Math.abs(m) > 1 ? 'diperbesar' : 'diperkecil'}`
          }
        />
      </dl>
    </Lab>
  )
}
