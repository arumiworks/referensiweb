import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { svgPoint } from '../svg.ts'
import { Choice, Fact, Slider, say } from '../ui.tsx'
import type { LabProps } from './lab.tsx'
import { C, Lab, near } from './lab.tsx'

const minus = (n: number) => say(n)
/** Square grid with axes, shared by every coordinate lab. */
export function Axes({ n, children, label }: { n: number; children: React.ReactNode; label: string }) {
  const ks = Array.from({ length: n * 2 + 1 }, (_, i) => i - n),
    every = n > 8 ? 2 : 1
  return (
    <svg viewBox={`${-n - 0.6} ${-n - 0.6} ${2 * n + 1.2} ${2 * n + 1.2}`} className="size-full" role="img" aria-label={label}>
      {ks.map((k) => (
        <path key={k} d={`M${k}${-n}V${n}M${-n} ${k}H${n}`} stroke={k ? '#c6c6c6' : C.ink} strokeWidth={(k ? 0.0025 : 0.006) * n} />
      ))}
      {ks
        .filter((k) => k && k % every === 0)
        .map((k) => (
          <g key={k} fontSize={n * 0.055} fill="#525252">
            <text x={k} y={n * 0.07} textAnchor="middle">
              {minus(k)}
            </text>
            <text x={-n * 0.02} y={-k + n * 0.02} textAnchor="end">
              {minus(k)}
            </text>
          </g>
        ))}
      {children}
    </svg>
  )
}

export function Pythagoras(p: LabProps) {
  const [a, setA] = useState(3),
    [b, setB] = useState(4),
    [view, setView] = useState<'persegi' | 'jarak'>('persegi')
  const c2 = a * a + b * b,
    c = Math.sqrt(c2),
    whole = Number.isInteger(c)
  const size = a + b + Math.max(a, b) + 3
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Buat segitiga dengan sisi miring 10.', ok: near(c, 10, 0.001), why: '6² + 8² = 36 + 64 = 100, akarnya 10.' },
        { ask: 'Cari tripel Pythagoras dengan sisi 5 sebagai sisi siku-siku.', ok: whole && (a === 5 || b === 5), why: '5² + 12² = 25 + 144 = 169 = 13².' },
        {
          ask: 'Buat segitiga siku-siku yang kedua sisi siku-sikunya sama panjang.',
          ok: a === b,
          why: 'Sisi miringnya selalu sisi × √2, sekitar 1,41 kalinya.',
        },
      ]}
      board={
        <svg
          viewBox={`${-a - b - 1} ${-a - b - 1.2} ${size + b + 2} ${size + a + 2}`}
          className="size-full"
          role="img"
          aria-label={`Segitiga siku-siku ${a} dan ${b}`}
        >
          {view === 'persegi' && (
            <>
              <rect width={b} height={b} fill="#a6c8ff" stroke={C.blue} strokeWidth="0.06" />
              <text x={b / 2} y={b / 2} fontSize={Math.max(0.6, b / 4)} textAnchor="middle" dominantBaseline="central">
                {b * b}
              </text>
              <rect x={-a} y={-a} width={a} height={a} fill="#fed7aa" stroke={C.orange} strokeWidth="0.06" />
              <text x={-a / 2} y={-a / 2} fontSize={Math.max(0.6, a / 4)} textAnchor="middle" dominantBaseline="central">
                {a * a}
              </text>
              <path d={`M0 ${-a}L${b} 0L${b + a} ${-b}L${a} ${-a - b}z`} fill="#a7f0ba" stroke={C.green} strokeWidth="0.06" />
              <text x={(a + b) / 2} y={-(a + b) / 2} fontSize={c / 4} textAnchor="middle" dominantBaseline="central">
                {c2}
              </text>
            </>
          )}
          <path d={`M0 0H${b}L0 ${-a}z`} fill={C.ink} />
          <path d="M0-0.5H0.5V0" fill="none" stroke="#fff" strokeWidth="0.08" />
        </svg>
      }
    >
      <Slider label="Sisi tegak" value={a} min={1} max={12} onChange={setA} />
      <Slider label="Sisi mendatar" value={b} min={1} max={12} onChange={setB} />
      <Choice
        label="Tampilan"
        value={view}
        options={[
          ['persegi', 'Dengan persegi'],
          ['jarak', 'Segitiga saja'],
        ]}
        onChange={setView}
      />
      <dl>
        <Fact name="a² + b²" value={`${a * a} + ${b * b} = ${c2}`} />
        <Fact name="Sisi miring" value={whole ? c : `√${c2} ≈ ${say(c)}`} />
        <Fact name="Tripel Pythagoras" value={whole ? 'ya' : 'bukan'} />
      </dl>
    </Lab>
  )
}

export const lineText = (m: number, c: number) =>
  `y = ${m === 0 ? '' : m === 1 ? 'x' : m === -1 ? '−x' : `${say(m)}x`}${m === 0 ? say(c) : c === 0 ? '' : c > 0 ? ` + ${say(c)}` : ` − ${say(-c)}`}`
export function LineGraph(p: LabProps) {
  const [m, setM] = useState(1),
    [c, setC] = useState(0)
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Buat garis yang memotong sumbu y di 3 dan turun ke kanan.',
          ok: c === 3 && m < 0,
          why: 'Gradien negatif membuat garis turun dari kiri ke kanan.',
        },
        { ask: 'Buat garis yang melalui titik (2, 5) dengan gradien 2.', ok: m === 2 && c === 1, why: '5 = 2 × 2 + c, jadi c = 1.' },
        { ask: 'Buat garis yang sejajar dengan y = −x + 1.', ok: m === -1 && c !== 1, why: 'Garis sejajar punya gradien sama dan titik potong berbeda.' },
      ]}
      board={
        <Axes n={8} label={lineText(m, c)}>
          <clipPath id="axes">
            <rect x="-8" y="-8" width="16" height="16" />
          </clipPath>
          <g clipPath="url(#axes)">
            <path d={`M-9 ${9 * m - c}L9 ${-9 * m - c}`} stroke={C.blue} strokeWidth="0.12" />
            <path d={`M0 ${-c}h1v${-m}z`} fill={C.orange} opacity="0.25" stroke={C.orange} strokeWidth="0.06" />
          </g>
          <circle cy={-c} r="0.2" fill={C.blue} />
          {Math.abs(c + m) <= 8 && <circle cx="1" cy={-c - m} r="0.2" fill={C.orange} />}
        </Axes>
      }
    >
      <p className="text-[1.9em]">{lineText(m, c)}</p>
      <Slider label="Gradien (m)" value={m} min={-4} max={4} step={0.5} onChange={setM} format={minus} />
      <Slider label="Titik potong sumbu y (c)" value={c} min={-6} max={6} onChange={setC} format={minus} />
      <dl>
        <Fact name="Setiap x bertambah 1" value={`y ${m < 0 ? 'berkurang' : m > 0 ? 'bertambah' : 'tetap'} ${m ? say(Math.abs(m)) : ''}`} />
        {m !== 0 && <Fact name="Titik potong sumbu x" value={say(-c / m)} />}
      </dl>
    </Lab>
  )
}

type Pt = [number, number]
const TRI: Pt[] = [
  [1, 1],
  [4, 1],
  [1, 3],
]
export type Move = 'geser' | 'cermin' | 'putar' | 'skala'
export const apply = (k: Move, [x, y]: Pt, o: { dx: number; dy: number; axis: 'x' | 'y' | 'yx'; turn: number; s: number }): Pt =>
  k === 'geser'
    ? [x + o.dx, y + o.dy]
    : k === 'cermin'
      ? o.axis === 'x'
        ? [x, -y]
        : o.axis === 'y'
          ? [-x, y]
          : [y, x]
      : k === 'putar'
        ? o.turn === 90
          ? [-y, x]
          : o.turn === 180
            ? [-x, -y]
            : [y, -x]
        : [x * o.s, y * o.s]
export function Transform(p: LabProps) {
  const [k, setK] = useState<Move>('geser'),
    [dx, setDx] = useState(0),
    [dy, setDy] = useState(0),
    [axis, setAxis] = useState<'x' | 'y' | 'yx'>('y'),
    [turn, setTurn] = useState(90),
    [s, setS] = useState(1)
  const out = TRI.map((q) => apply(k, q, { dx, dy, axis, turn, s })),
    same = (t: Pt[]) => out.every((q, i) => q[0] === t[i]![0] && q[1] === t[i]![1])
  const poly = (t: Pt[]) => t.map(([x, y]) => `${x},${-y}`).join(' ')
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Pindahkan titik A(1, 1) ke A′(−4, 3) dengan translasi.',
          ok: k === 'geser' && dx === -5 && dy === 2,
          why: 'Translasinya 5 satuan ke kiri dan 2 satuan ke atas.',
        },
        {
          ask: 'Buat A′(−1, 1) dengan pencerminan.',
          ok:
            k === 'cermin' &&
            same([
              [-1, 1],
              [-4, 1],
              [-1, 3],
            ]),
          why: 'Pencerminan terhadap sumbu y mengubah tanda x.',
        },
        {
          ask: 'Buat bayangan yang luasnya empat kali semula.',
          ok: k === 'skala' && Math.abs(s) === 2,
          why: 'Faktor skala 2 mengalikan panjang dua kali dan luas empat kali.',
        },
        { ask: 'Putar segitiga setengah putaran.', ok: k === 'putar' && turn === 180, why: 'Rotasi 180° mengubah tanda x dan y.' },
      ]}
      board={
        <Axes n={9} label="Segitiga dan bayangannya">
          <polygon points={poly(TRI)} fill={C.blue} opacity="0.35" stroke={C.blue} strokeWidth="0.1" />
          {k === 'cermin' && (
            <path d={axis === 'x' ? 'M-9 0H9' : axis === 'y' ? 'M0-9V9' : 'M-9 9 9-9'} stroke={C.purple} strokeWidth="0.12" strokeDasharray="0.4 0.25" />
          )}
          <motion.polygon
            initial={false}
            animate={{ points: poly(out) }}
            points={poly(out)}
            fill={C.orange}
            opacity="0.55"
            stroke={C.orange}
            strokeWidth="0.1"
          />
          {TRI.map(([x, y], i) => (
            <text key={i} x={x} y={-y - 0.25} fontSize="0.65" fill={C.blue} fontWeight="600">
              {'ABC'[i]}
            </text>
          ))}
          {out.map(([x, y], i) => (
            <text key={i} x={x} y={-y + 0.75} fontSize="0.65" fill={C.orange} fontWeight="600">
              {'ABC'[i]}′
            </text>
          ))}
        </Axes>
      }
    >
      <Choice
        label="Transformasi"
        value={k}
        options={[
          ['geser', 'Translasi'],
          ['cermin', 'Refleksi'],
          ['putar', 'Rotasi'],
          ['skala', 'Dilatasi'],
        ]}
        onChange={setK}
      />
      {k === 'geser' && (
        <>
          <Slider label="Mendatar" value={dx} min={-8} max={5} onChange={setDx} format={minus} />
          <Slider label="Tegak" value={dy} min={-8} max={5} onChange={setDy} format={minus} />
        </>
      )}
      {k === 'cermin' && (
        <Choice
          label="Garis cermin"
          value={axis}
          options={[
            ['x', 'Sumbu x'],
            ['y', 'Sumbu y'],
            ['yx', 'y = x'],
          ]}
          onChange={setAxis}
        />
      )}
      {k === 'putar' && (
        <Choice
          label="Besar putaran berlawanan jarum jam"
          value={turn}
          options={[
            [90, '90°'],
            [180, '180°'],
            [270, '270°'],
          ]}
          onChange={setTurn}
        />
      )}
      {k === 'skala' && <Slider label="Faktor skala dari (0, 0)" value={s} min={-2} max={2} step={0.5} onChange={setS} format={minus} />}
      <dl>
        {TRI.map((q, i) => (
          <Fact key={i} name={`${'ABC'[i]}(${q.join(', ')})`} value={`(${out[i]!.map((v) => say(v)).join(', ')})`} />
        ))}
      </dl>
    </Lab>
  )
}

export function Area(p: LabProps) {
  const [w, setW] = useState(5),
    [h, setH] = useState(3)
  const area = w * h,
    per = 2 * (w + h)
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Buat persegi panjang dengan luas 24 petak.', ok: area === 24, why: 'Banyak pasangan sisi menghasilkan 24, misalnya 6 × 4 atau 8 × 3.' },
        {
          ask: 'Buat luas 24 petak dengan keliling paling pendek.',
          ok: area === 24 && per === 20,
          why: 'Untuk luas yang sama, bentuk yang mendekati persegi punya keliling lebih pendek.',
        },
        { ask: 'Buat keliling 20 satuan dengan luas paling besar.', ok: w === 5 && h === 5, why: 'Persegi 5 × 5 memberi luas 25 petak.' },
      ]}
      board={
        <svg viewBox="-1 -1.4 12.4 12" className="size-full" role="img" aria-label={`Persegi panjang ${w} kali ${h}`}>
          {Array.from({ length: 11 }, (_, i) => (
            <path key={i} d={`M${i} 0V10M0 ${i}H10`} stroke="#c6c6c6" strokeWidth="0.03" />
          ))}
          <motion.rect x="0" y="0" initial={false} animate={{ width: w, height: h }} fill="#a6c8ff" stroke={C.blue} strokeWidth="0.16" />
          {Array.from({ length: area }, (_, i) => (
            <text key={i} x={(i % w) + 0.5} y={Math.floor(i / w) + 0.63} fontSize="0.36" textAnchor="middle" fill="#001d6c">
              {i + 1}
            </text>
          ))}
          <text x={w / 2} y="-0.35" fontSize="0.6" textAnchor="middle">
            {w}
          </text>
          <text x="-0.5" y={h / 2 + 0.2} fontSize="0.6" textAnchor="middle">
            {h}
          </text>
        </svg>
      }
    >
      <Slider label="Panjang" value={w} min={1} max={10} onChange={setW} />
      <Slider label="Lebar" value={h} min={1} max={10} onChange={setH} />
      <dl>
        <Fact name="Luas" value={`${w} × ${h} = ${area} petak`} />
        <Fact name="Keliling" value={`2 × (${w} + ${h}) = ${per}`} />
      </dl>
    </Lab>
  )
}

export function Cuboid(p: LabProps) {
  const [a, setA] = useState(3),
    [b, setB] = useState(2),
    [c, setC] = useState(2)
  const iso = (x: number, y: number, z: number) => `${((x - y) * 0.866).toFixed(3)},${((x + y) * 0.5 - z).toFixed(3)}`
  const face = (q: [number, number, number][], fill: string, key: string) => (
    <polygon key={key} points={q.map((v) => iso(...v)).join(' ')} fill={fill} stroke="#fff" strokeWidth="0.05" />
  )
  const f: React.ReactNode[] = []
  for (let x = 0; x < a; x++)
    for (let y = 0; y < b; y++)
      f.push(
        face(
          [
            [x, y, c],
            [x + 1, y, c],
            [x + 1, y + 1, c],
            [x, y + 1, c],
          ],
          '#82cfff',
          `t${x},${y}`,
        ),
      )
  for (let x = 0; x < a; x++)
    for (let z = 0; z < c; z++)
      f.push(
        face(
          [
            [x, b, z],
            [x + 1, b, z],
            [x + 1, b, z + 1],
            [x, b, z + 1],
          ],
          C.blue,
          `f${x},${z}`,
        ),
      )
  for (let y = 0; y < b; y++)
    for (let z = 0; z < c; z++)
      f.push(
        face(
          [
            [a, y, z],
            [a, y + 1, z],
            [a, y + 1, z + 1],
            [a, y, z + 1],
          ],
          '#001d6c',
          `s${y},${z}`,
        ),
      )
  const vol = a * b * c
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Buat balok dengan volume 24 kubus satuan.', ok: vol === 24, why: 'Volume adalah banyak kubus satu lapis dikali banyak lapisan.' },
        { ask: 'Buat kubus dengan volume 27.', ok: a === 3 && b === 3 && c === 3, why: '3 × 3 × 3 = 27.' },
        { ask: 'Buat balok lain dengan volume 24 dan tinggi 4.', ok: vol === 24 && c === 4, why: 'Luas alasnya harus 6, karena 6 × 4 = 24.' },
      ]}
      board={
        <svg
          viewBox={`${-b * 0.866 - 0.6} ${-c - 0.6} ${(a + b) * 0.866 + 1.2} ${(a + b) * 0.5 + c + 1.2}`}
          className="size-full"
          role="img"
          aria-label={`Balok ${a} kali ${b} kali ${c}`}
        >
          {f}
        </svg>
      }
    >
      <Slider label="Panjang" value={a} min={1} max={6} onChange={setA} />
      <Slider label="Lebar" value={b} min={1} max={6} onChange={setB} />
      <Slider label="Tinggi" value={c} min={1} max={6} onChange={setC} />
      <dl>
        <Fact name="Satu lapis" value={`${a} × ${b} = ${a * b}`} />
        <Fact name="Volume" value={`${a * b} × ${c} = ${vol}`} />
        <Fact name="Luas permukaan" value={2 * (a * b + a * c + b * c)} />
      </dl>
    </Lab>
  )
}

export const angleKind = (d: number) =>
  d === 0 ? 'nol' : d < 90 ? 'lancip' : d === 90 ? 'siku-siku' : d < 180 ? 'tumpul' : d === 180 ? 'lurus' : d < 360 ? 'refleks' : 'penuh'
export function Angle(p: LabProps) {
  const [d, setD] = useState(40),
    svg = useRef<SVGSVGElement>(null),
    down = useRef(false)
  const xy = (deg: number, r: number) => `${(Math.cos((deg * Math.PI) / 180) * r).toFixed(2)} ${(-Math.sin((deg * Math.PI) / 180) * r).toFixed(2)}`
  const drag = (e: React.PointerEvent) => {
    if (!down.current) return
    const q = svgPoint(e, svg.current)
    setD((Math.round((((Math.atan2(-q.y, q.x) * 180) / Math.PI + 360) % 360) / 5) * 5) % 360)
  }
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Buat sudut siku-siku.', ok: d === 90, why: 'Sudut siku-siku besarnya 90°, seperti pojok buku.' },
        { ask: 'Buat sudut tumpul yang lebih dari 120°.', ok: d > 120 && d < 180, why: 'Sudut tumpul berada di antara 90° dan 180°.' },
        { ask: 'Buat sudut yang menjadi pelurus sudut 50°.', ok: d === 130, why: 'Dua sudut yang saling berpelurus berjumlah 180°.' },
      ]}
      board={
        <svg
          ref={svg}
          viewBox="-60 -56 120 112"
          className="size-full touch-none"
          role="img"
          aria-label={`Sudut ${d} derajat`}
          onPointerDown={(e) => {
            down.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            drag(e)
          }}
          onPointerMove={drag}
          onPointerUp={() => {
            down.current = false
          }}
        >
          <circle r="44" fill={C.pale} stroke={C.soft} strokeWidth="0.5" />
          {Array.from({ length: 36 }, (_, i) => i * 10).map((a) => (
            <g key={a}>
              <path d={`M${xy(a, 44)}L${xy(a, a % 30 ? 41 : 38)}`} stroke={C.ink} strokeWidth="0.4" />
              {a % 30 === 0 && (
                <text x={xy(a, 50).split(' ')[0]} y={xy(a, 50).split(' ')[1]} fontSize="4" textAnchor="middle" dominantBaseline="central">
                  {a}
                </text>
              )}
            </g>
          ))}
          {d === 90 ? (
            <path d="M12 0V-12H0" fill="none" stroke={C.orange} strokeWidth="1.2" />
          ) : (
            d > 0 && (
              <path d={`M0 0L${xy(0, 16)}A16 16 0 ${d > 180 ? 1 : 0} 0 ${xy(d, 16)}z`} fill={C.orange} opacity="0.3" stroke={C.orange} strokeWidth="0.8" />
            )
          )}
          <path d={`M0 0H42M0 0L${xy(d, 42)}`} stroke={C.ink} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx={xy(d, 42).split(' ')[0]} cy={xy(d, 42).split(' ')[1]} r="4" fill={C.blue} />
          <circle r="1.8" fill={C.ink} />
        </svg>
      }
    >
      <p className="tnum text-[2.6em]">
        {d}° <span className="text-[0.55em] text-muted-foreground">sudut {angleKind(d)}</span>
      </p>
      <Slider label="Besar sudut" value={d} min={0} max={355} step={5} unit="°" onChange={setD} />
      <dl>
        {d <= 90 && <Fact name="Penyiku" value={`${90 - d}°`} />}
        {d <= 180 && <Fact name="Pelurus" value={`${180 - d}°`} />}
      </dl>
      <p className="text-muted-foreground">Titik biru bisa diseret.</p>
    </Lab>
  )
}

export const riemann = (f: (x: number) => number, a: number, b: number, n: number, at: number) => {
  const w = (b - a) / n
  return Array.from({ length: n }, (_, i) => f(a + (i + at) * w) * w).reduce((x, y) => x + y, 0)
}
export function Riemann(p: LabProps) {
  const [n, setN] = useState(4),
    [at, setAt] = useState(0),
    f = (x: number) => 0.25 * x * x,
    b = 4,
    exact = 64 / 12
  const sum = riemann(f, 0, b, n, at),
    w = b / n
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Dengan 4 persegi panjang, cari perkiraan yang lebih besar dari luas sebenarnya.',
          ok: n === 4 && at === 1,
          why: 'Fungsinya naik, jadi tinggi dari ujung kanan selalu berlebih.',
        },
        {
          ask: 'Buat selisihnya kurang dari 0,05.',
          ok: Math.abs(sum - exact) < 0.05,
          why: 'Titik tengah atau persegi panjang yang lebih banyak membuat perkiraan lebih dekat.',
        },
      ]}
      board={
        <svg viewBox="-0.6 -4.6 5.4 5.3" className="size-full" role="img" aria-label="Luas di bawah kurva">
          {Array.from({ length: n }, (_, i) => {
            const h = f((i + at) * w)
            return <rect key={i} x={i * w} y={-h} width={w} height={h} fill="#a6c8ff" stroke={C.blue} strokeWidth="0.02" />
          })}
          <path d="M0-4.4V0H4.6" fill="none" stroke={C.ink} strokeWidth="0.04" />
          <polyline points={Array.from({ length: 45 }, (_, i) => `${i / 10.5},${-f(i / 10.5)}`).join(' ')} fill="none" stroke={C.orange} strokeWidth="0.06" />
          {[1, 2, 3, 4].map((x) => (
            <g key={x} fontSize="0.24">
              <text x={x} y="0.32" textAnchor="middle">
                {x}
              </text>
              <text x="-0.12" y={-x + 0.08} textAnchor="end">
                {x}
              </text>
            </g>
          ))}
        </svg>
      }
    >
      <p className="text-[1.4em]">f(x) = ¼x², dari 0 sampai 4</p>
      <Slider label="Banyak persegi panjang" value={n} min={2} max={40} step={2} onChange={setN} />
      <Choice
        label="Tinggi diambil dari"
        value={at}
        options={[
          [0, 'Ujung kiri'],
          [0.5, 'Titik tengah'],
          [1, 'Ujung kanan'],
        ]}
        onChange={setAt}
      />
      <dl>
        <Fact name="Jumlah luas" value={say(sum, 3)} />
        <Fact name="Luas sebenarnya" value={`16/3 ≈ ${say(exact, 3)}`} />
        <Fact name="Selisih" value={say(Math.abs(sum - exact), 3)} />
      </dl>
    </Lab>
  )
}

const EXACT: Record<number, [string, string, string]> = {
  0: ['0', '1', '0'],
  30: ['1/2', '√3/2', '1/√3'],
  45: ['√2/2', '√2/2', '1'],
  60: ['√3/2', '1/2', '√3'],
  90: ['1', '0', 'tak terdefinisi'],
  180: ['0', '−1', '0'],
  270: ['−1', '0', 'tak terdefinisi'],
  360: ['0', '1', '0'],
}
export function Trig(p: LabProps) {
  const [d, setD] = useState(30),
    r = (d * Math.PI) / 180,
    s = Math.sin(r),
    c = Math.cos(r),
    e = EXACT[d]
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Cari sudut di kuadran I yang sinus dan kosinusnya sama.', ok: d === 45, why: 'Pada 45°, segitiganya sama kaki.' },
        { ask: 'Cari sudut lain yang sinusnya juga ½.', ok: d === 150, why: 'sin 150° = sin 30° karena keduanya sama tinggi pada lingkaran.' },
        { ask: 'Cari sudut dengan kosinus paling kecil.', ok: d === 180, why: 'Kosinus adalah posisi mendatar, paling kiri di −1.' },
      ]}
      board={
        <svg viewBox="-1.25 -1.25 5 2.5" className="size-full" role="img" aria-label="Lingkaran satuan dan grafik sinus">
          <circle r="1" fill="none" stroke={C.ink} strokeWidth="0.02" />
          <path d="M-1.15 0H1.15M0-1.15V1.15" stroke={C.grey} strokeWidth="0.01" />
          <path d={`M0 0L${c} ${-s}`} stroke={C.ink} strokeWidth="0.03" />
          <path d={`M${c} 0V${-s}`} stroke={C.orange} strokeWidth="0.04" />
          <path d={`M0 0H${c}`} stroke={C.blue} strokeWidth="0.04" />
          <circle cx={c} cy={-s} r="0.05" />
          <g transform="translate(1.5 0)">
            <path d="M0-1.1V1.1M0 0H2.1" stroke={C.grey} strokeWidth="0.01" />
            <polyline
              points={Array.from({ length: 73 }, (_, i) => `${(i / 72) * 2},${-Math.sin((i * 5 * Math.PI) / 180)}`).join(' ')}
              fill="none"
              stroke={C.orange}
              strokeWidth="0.025"
            />
            <polyline
              points={Array.from({ length: 73 }, (_, i) => `${(i / 72) * 2},${-Math.cos((i * 5 * Math.PI) / 180)}`).join(' ')}
              fill="none"
              stroke={C.blue}
              strokeWidth="0.025"
            />
            <path d={`M${(d / 360) * 2}-1.1V1.1`} stroke={C.ink} strokeWidth="0.012" strokeDasharray="0.04 0.03" />
            <circle cx={(d / 360) * 2} cy={-s} r="0.045" fill={C.orange} />
            <circle cx={(d / 360) * 2} cy={-c} r="0.045" fill={C.blue} />
            {[90, 180, 270, 360].map((a) => (
              <text key={a} x={(a / 360) * 2} y="0.14" fontSize="0.1" textAnchor="middle">
                {a}°
              </text>
            ))}
          </g>
        </svg>
      }
    >
      <Slider label="Sudut" value={d} min={0} max={360} step={15} unit="°" onChange={setD} />
      <dl>
        <Fact name="sin (jingga)" value={e ? e[0] : say(s, 3)} />
        <Fact name="cos (biru)" value={e ? e[1] : say(c, 3)} />
        <Fact name="tan" value={e ? e[2] : say(s / c, 3)} />
      </dl>
    </Lab>
  )
}

type Seg = [number, number, number, number]
export function tree(depth: number, angle: number): Seg[] {
  const out: Seg[] = []
  const go = (x: number, y: number, a: number, l: number, d: number) => {
    if (!d) return
    const x2 = x + Math.sin(a) * l,
      y2 = y - Math.cos(a) * l
    out.push([x, y, x2, y2])
    const t = (angle * Math.PI) / 180
    go(x2, y2, a - t, l * 0.7, d - 1)
    go(x2, y2, a + t, l * 0.7, d - 1)
  }
  go(0, 0, 0, 28, depth)
  return out
}
export function Fractal(p: LabProps) {
  const [kind, setKind] = useState<'pohon' | 'segitiga'>('segitiga'),
    [n, setN] = useState(1),
    [a, setA] = useState(30)
  const tri: string[] = []
  const go = (x: number, y: number, s: number, d: number) => {
    const h = s * 0.866
    if (d === 0) {
      tri.push(`${x},${y} ${x + s},${y} ${x + s / 2},${y - h}`)
      return
    }
    go(x, y, s / 2, d - 1)
    go(x + s / 2, y, s / 2, d - 1)
    go(x + s / 4, y - h / 2, s / 2, d - 1)
  }
  if (kind === 'segitiga') go(-48, 42, 96, n - 1)
  const count = kind === 'segitiga' ? 3 ** (n - 1) : 2 ** n - 1
  return (
    <Lab
      {...p}
      missions={[
        {
          ask: 'Pada pola segitiga, temukan tahap dengan 27 segitiga hitam.',
          ok: kind === 'segitiga' && n === 4,
          why: 'Banyak segitiga dikali 3 tiap tahap: 1, 3, 9, 27.',
        },
        { ask: 'Pada pola pohon, temukan tahap dengan 31 ranting.', ok: kind === 'pohon' && n === 5, why: 'Jumlahnya 1 + 2 + 4 + 8 + 16 = 31, atau 2⁵ − 1.' },
      ]}
      board={
        <svg viewBox={kind === 'pohon' ? '-60 -88 120 92' : '-52 -46 104 92'} className="size-full" role="img" aria-label="Pola fraktal">
          {kind === 'pohon'
            ? tree(n, a).map((s, i) => (
                <path
                  key={i}
                  d={`M${s[0]} ${s[1]}L${s[2]} ${s[3]}`}
                  stroke={C.ink}
                  strokeWidth={Math.max(0.3, Math.hypot(s[2] - s[0], s[3] - s[1]) / 12)}
                  strokeLinecap="round"
                />
              ))
            : tri.map((t) => <polygon key={t} points={t} fill={C.ink} />)}
        </svg>
      }
    >
      <Choice
        label="Pola"
        value={kind}
        options={[
          ['segitiga', 'Segitiga'],
          ['pohon', 'Pohon'],
        ]}
        onChange={setKind}
      />
      <Slider label="Tahap" value={n} min={1} max={kind === 'pohon' ? 9 : 7} onChange={setN} />
      {kind === 'pohon' && <Slider label="Sudut cabang" value={a} min={10} max={90} step={5} unit="°" onChange={setA} />}
      <dl>
        <Fact name={kind === 'pohon' ? 'Banyak ranting' : 'Segitiga hitam'} value={say(count)} />
        <Fact name="Pola" value={kind === 'pohon' ? '2ⁿ − 1' : '3ⁿ⁻¹'} />
      </dl>
    </Lab>
  )
}

export function MapScale(p: LabProps) {
  const [cm, setCm] = useState(4),
    [s, setS] = useState(100000),
    km = (cm * s) / 100000
  return (
    <Lab
      {...p}
      missions={[
        { ask: 'Tunjukkan jarak sebenarnya 10 km pada skala 1 : 200.000.', ok: s === 200000 && cm === 5, why: '5 cm × 200.000 = 1.000.000 cm = 10 km.' },
        { ask: 'Dengan jarak peta 4 cm, buat jarak sebenarnya 20 km.', ok: cm === 4 && s === 500000, why: 'Skala = 2.000.000 cm : 4 cm = 500.000.' },
        {
          ask: 'Pilih skala yang menampilkan wilayah paling rinci.',
          ok: s === 50000,
          why: 'Penyebut yang kecil berarti wilayahnya digambar lebih besar dan rinci.',
        },
      ]}
      board={
        <svg viewBox="0 0 120 78" className="size-full" role="img" aria-label="Peta khayalan dengan dua tempat">
          <rect width="120" height="78" fill={C.water} />
          <path d="M6 40Q10 12 40 14T84 8 114 34 98 64 58 70 18 66 6 40z" fill="#d9f99d" stroke={C.green} strokeWidth="0.6" />
          <path d="M34 14Q44 34 36 50T44 70" fill="none" stroke="#4589ff" strokeWidth="1.4" />
          <path d="m70 22 6-9 6 9zM80 24l5-8 5 8z" fill="#a16207" />
          <path d="M14 46Q50 58 104 38" fill="none" stroke="#fff" strokeWidth="1.4" />
          <circle cx="18" cy="38" r="1.8" fill={C.ink} />
          <text x="18" y="34.5" fontSize="4" textAnchor="middle">
            Sekolah
          </text>
          <path d={`M18 38H${18 + cm * 9}`} stroke={C.orange} strokeWidth="1" />
          <circle cx={18 + cm * 9} cy="38" r="1.8" fill={C.orange} />
          <text x={18 + cm * 9} y="34.5" fontSize="4" textAnchor="middle">
            Pasar
          </text>
          <text x={18 + cm * 4.5} y="43" fontSize="4" textAnchor="middle" fill={C.orange}>
            {say(cm, 1)} cm di peta
          </text>
          <g transform="translate(110 14)">
            <path d="M0-8 2.5 0H-2.5z" fill={C.ink} />
            <text y="5" fontSize="4" textAnchor="middle">
              U
            </text>
          </g>
          <g transform="translate(6 74)">
            <path d="M0 0H18M0-1.5v3M9-1.5v3M18-1.5v3" stroke={C.ink} strokeWidth="0.6" />
            <text x="21" y="1.3" fontSize="3.4">
              {say((2 * s) / 100000)} km
            </text>
          </g>
        </svg>
      }
    >
      <Slider label="Jarak pada peta" value={cm} min={1} max={9} step={0.5} unit="cm" onChange={setCm} />
      <Choice label="Skala" value={s} options={[50000, 100000, 200000, 500000].map((v) => [v, `1 : ${say(v)}`] as const)} onChange={setS} />
      <dl>
        <Fact name="Dalam cm" value={`${say(cm)} × ${say(s)}`} />
        <Fact name="Jarak sebenarnya" value={`${say(km)} km`} />
      </dl>
      <p className="t-small text-muted-foreground">Petanya khayalan. Panjang di layar berbeda pada tiap ukuran papan.</p>
    </Lab>
  )
}
