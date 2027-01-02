import type { Figure } from '../../shared/generators.ts'
import { seeded } from '../../shared/generators.ts'
import { shuffle } from '../../shared/questions.ts'
import { Picture } from './pictures.tsx'

export function ClockFace({ h, m, className }: { h: number; m: number; className?: string }) {
  const hand = (deg: number, len: number, w: number) => (
    <line
      x1="0"
      y1="0"
      x2={Math.sin((deg * Math.PI) / 180) * len}
      y2={-Math.cos((deg * Math.PI) / 180) * len}
      stroke="var(--color-ink)"
      strokeWidth={w}
      strokeLinecap="round"
    />
  )
  return (
    <svg viewBox="-52 -52 104 104" className={className} role="img" aria-label="Gambar jam">
      <circle r="49" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="2.5" />
      {Array.from({ length: 60 }, (_, i) => (
        <line key={i} x1="0" y1="-46" x2="0" y2={i % 5 ? -44 : -41} stroke="var(--color-ink)" strokeWidth={i % 5 ? 0.6 : 1.5} transform={`rotate(${i * 6})`} />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 1) * Math.PI) / 6
        return (
          <text key={i} x={Math.sin(a) * 34} y={-Math.cos(a) * 34} fontSize="9" textAnchor="middle" dominantBaseline="central" fill="var(--color-ink)">
            {i + 1}
          </text>
        )
      })}
      {hand((h % 12) * 30 + m / 2, 22, 4)}
      {hand(m * 6, 33, 2.5)}
      <circle r="3" fill="var(--color-ink)" />
    </svg>
  )
}
/** Palette of visuals/MASTER.md. */
const P = { coral: '#ff7a59', sunflower: '#ffc233', teal: '#2bb3a3', sky: '#4aa8ff', violet: '#8b6cf0', cream: '#fff7ea', ink: '#2b1d1a', wood: '#b08850' }
type Of<K extends Figure['kind']> = Extract<Figure, { kind: K }>

/** From x = 0 to exactly `w`, so its ends can be measured. `y` is the middle. */
function Thing({ thing, w, y }: { thing: Of<'span'>['thing']; w: number; y: number }) {
  if (thing === 'pita')
    return (
      <g transform={`translate(0 ${y})`}>
        <path d={`M0-5H${w}V5H0z`} fill={P.violet} />
        <path d={`M0-1.5H${w}v3H0z`} fill="#fff" opacity="0.35" />
      </g>
    )
  if (thing === 'lidi') return <path d={`M1.2 ${y}H${w - 1.2}`} stroke={P.wood} strokeWidth="2.4" strokeLinecap="round" />
  return (
    <g transform={`translate(0 ${y})`}>
      <path d="M0-5h5V5H0z" fill="#ff8fb1" />
      <path d="M5-5h4V5H5z" fill="#a8b0b8" />
      <path d={`M9-5H${w - 11}V5H9z`} fill={P.sky} />
      <path d={`M9-1.7H${w - 11}v3.4H9z`} fill="#fff" opacity="0.3" />
      <path d={`M${w - 11}-5L${w} 0L${w - 11} 5z`} fill="#f0cfa0" />
      <path d={`M${w - 3.7}-1.7L${w} 0L${w - 3.7} 1.7z`} fill={P.ink} />
    </g>
  )
}
const U = 20
function Span({ thing, unit, n, shown = n }: Of<'span'>) {
  return (
    <svg
      viewBox={`${(n * U) / 2 - 93} 0 186 48`}
      className="max-h-[30vh] min-h-0 w-[34em] max-w-full"
      role="img"
      aria-label={`Gambar ${thing} dan ${unit} yang disusun rapat di bawahnya`}
    >
      <Thing thing={thing} w={n * U} y={12} />
      <path d={`M0 20V44M${n * U} 20V44`} stroke={P.ink} strokeWidth="0.7" strokeDasharray="2 2" />
      {Array.from({ length: shown }, (_, i) => {
        const c = i % 2 ? P.teal : P.coral
        return (
          <g key={i} transform={`translate(${i * U} 26)`}>
            {unit === 'kubus' ? (
              <>
                <rect x="0.3" y="0" width={U - 0.6} height="16" rx="2" fill={c} />
                <path d="M2.3 0h15.4a2 2 0 0 1 2 2v2H.3V2a2 2 0 0 1 2-2z" fill="#fff" opacity="0.3" />
              </>
            ) : (
              <path
                d="M6 5.5H15a2.5 2.5 0 0 1 0 5H4.5a3.7 3.7 0 0 1 0-7.9H15.5a3.7 3.7 0 0 1 0 10.4H7"
                transform="translate(.4 .5) scale(.94)"
                fill="none"
                stroke={c}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}
function Ribbons({ lengths }: Of<'ribbons'>) {
  return (
    <svg viewBox="0 0 184 66" className="max-h-[32vh] min-h-0 w-[32em] max-w-full" role="img" aria-label="Tiga pita, A, B, dan C, yang ujung kirinya sejajar">
      <path d="M20 2V64" stroke={P.ink} strokeWidth="0.8" strokeDasharray="2 2" />
      {lengths.map((n, i) => (
        <g key={i} transform={`translate(20 ${12 + i * 21})`}>
          <rect y="-6" width={n * 17.5} height="12" fill={[P.violet, P.coral, P.teal][i]} />
          <rect y="-2" width={n * 17.5} height="4" fill="#fff" opacity="0.35" />
          <text x="-10" fontSize="12" fontWeight="600" textAnchor="middle" dominantBaseline="central" fill="var(--color-ink)">
            {'ABC'[i]}
          </text>
        </g>
      ))}
    </svg>
  )
}
/** Rods of ten beside loose cubes, all the same size, so that ten looks like ten. */
function Tens({ tens, ones }: Of<'tens'>) {
  const cube = (x: number, y: number, c: string) => (
    <g key={`${x} ${y}`}>
      <rect x={x} y={y} width="9.4" height="9.4" rx="1.5" fill={c} />
      <rect x={x} y={y} width="9.4" height="2.6" rx="1.3" fill="#fff" opacity="0.3" />
    </g>
  )
  const start = tens * 14 + 6,
    w = start + Math.ceil(ones / 5) * 14
  return (
    <svg
      viewBox={`0 0 ${w} 100`}
      className="h-[12em] max-h-[34vh] min-h-0 max-w-full"
      role="img"
      aria-label="Batang berisi sepuluh kubus dan kubus lepas untuk dihitung"
    >
      {Array.from({ length: tens }, (_, t) => (
        <g key={t}>
          <rect x={t * 14} width="9.4" height="99.4" rx="1.5" fill="#2f86d6" />
          {Array.from({ length: 10 }, (_, k) => cube(t * 14, k * 10, P.sky))}
        </g>
      ))}
      {Array.from({ length: ones }, (_, k) => cube(start + Math.floor(k / 5) * 14, 88 - (k % 5) * 13, P.coral))}
    </svg>
  )
}
/** Loose marbles, one per hidden cell, so they never overlap. The same seed always gives the same picture. */
function Marbles({ n, seed }: Of<'marbles'>) {
  const r = seeded(seed),
    cells = shuffle(
      Array.from({ length: 60 }, (_, i) => i),
      r,
    ).slice(0, n)
  return (
    <svg viewBox="0 0 160 84" className="max-h-[34vh] min-h-0 w-[24em] max-w-full" role="img" aria-label="Kelereng yang tersebar untuk diperkirakan banyaknya">
      {cells.map((c, i) => {
        const x = (c % 10) * 16 + 6 + r() * 4,
          y = Math.floor(c / 10) * 14 + 6 + r() * 2
        return (
          <g key={c}>
            <circle cx={x} cy={y} r="5" fill={[P.coral, P.teal, P.violet][i % 3]} />
            <circle cx={x - 1.6} cy={y - 1.8} r="1.3" fill="#fff" opacity="0.7" />
          </g>
        )
      })}
    </svg>
  )
}
function Ruler({ from, to }: Of<'ruler'>) {
  const cm = 14
  return (
    <svg viewBox="-9 0 186 56" className="max-h-[32vh] min-h-0 w-[38em] max-w-full" role="img" aria-label="Pensil di atas penggaris 12 sentimeter">
      <g transform={`translate(${from * cm} 0)`}>
        <Thing thing="pensil" w={(to - from) * cm} y={11} />
      </g>
      <path d={`M${from * cm} 18v8M${to * cm} 18v8`} stroke={P.ink} strokeWidth="0.8" strokeDasharray="2 1.5" />
      <rect x="-7" y="26" width="182" height="28" rx="2" fill={P.sunflower} />
      {Array.from({ length: 121 }, (_, i) => (
        <path key={i} d={`M${(i * cm) / 10} 26v${i % 10 === 0 ? 9 : i % 5 === 0 ? 6 : 3.5}`} stroke={P.ink} strokeWidth={i % 10 === 0 ? 0.9 : 0.35} />
      ))}
      {Array.from({ length: 13 }, (_, i) => (
        <text key={i} x={i * cm} y="44" fontSize="8.5" fontWeight="600" textAnchor="middle" fill={P.ink}>
          {i}
        </text>
      ))}
      <text x="174" y="52.5" fontSize="6" textAnchor="end" fill={P.ink}>
        cm
      </text>
    </svg>
  )
}
function KitchenScale({ grams }: Of<'scale'>) {
  const deg = (g: number) => -150 + (g / 1000) * 300
  const at = (g: number, r: number) => {
    const a = (deg(g) * Math.PI) / 180
    return [Math.sin(a) * r, -Math.cos(a) * r] as const
  }
  return (
    <svg
      viewBox="-60 -70 120 126"
      className="h-[13em] max-h-[34vh] min-h-0 max-w-full"
      role="img"
      aria-label="Timbangan dapur dengan jarum, dari 0 sampai 1 kilogram"
    >
      <path d="M-44-69h88q-4 9-16 9h-56q-12 0-16-9z" fill="#a8b0b8" />
      <path d="M-7-61H7v8H-7z" fill="#7d868f" />
      <rect x="-55" y="-54" width="110" height="110" rx="16" fill={P.teal} />
      <circle r="51" fill={P.cream} />
      {Array.from({ length: 21 }, (_, i) => {
        const [x1, y1] = at(i * 50, 49.5),
          [x2, y2] = at(i * 50, i % 2 ? 45 : 41)
        return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={P.ink} strokeWidth={i % 2 ? 0.8 : 1.7} />
      })}
      {[0, 200, 400, 600, 800, 1000].map((g) => {
        const [x, y] = at(g, g === 400 || g === 600 ? 33 : 30)
        const dx = g === 0 || g === 400 ? -5 : g === 600 || g === 1000 ? 5 : 0
        return (
          <text
            key={g}
            x={x + dx}
            y={y + (g === 0 || g === 1000 ? 3 : 0)}
            fontSize="10"
            fontWeight="700"
            textAnchor="middle"
            dominantBaseline="central"
            fill={P.ink}
          >
            {g === 1000 ? '1 kg' : g || '0 g'}
          </text>
        )
      })}
      <g transform={`rotate(${deg(grams)})`}>
        <path d="M-2.2 7 0-43 2.2 7z" fill="#d94b45" />
      </g>
      <circle r="4" fill={P.ink} />
    </svg>
  )
}
export function QuestionFigure({ figure }: { figure: Figure }) {
  if (figure.kind === 'image') return <img src={figure.url} alt="Gambar soal" className="h-[13em] max-h-[34vh] min-h-0 object-contain" />
  if (figure.kind === 'clock') return <ClockFace h={figure.h} m={figure.m} className="h-[11em] max-h-[32vh]" />
  if (figure.kind === 'span') return <Span {...figure} />
  if (figure.kind === 'ribbons') return <Ribbons {...figure} />
  if (figure.kind === 'tens') return <Tens {...figure} />
  if (figure.kind === 'marbles') return <Marbles {...figure} />
  if (figure.kind === 'ruler') return <Ruler {...figure} />
  if (figure.kind === 'scale') return <KitchenScale {...figure} />
  return (
    <div className="count flex max-w-[18em] flex-wrap justify-center gap-[0.2em]" role="img" aria-label="Kumpulan gambar untuk dihitung">
      {Array.from({ length: figure.n }, (_, i) => (
        <Picture key={i} name={figure.thing} className="size-[2.8em]" />
      ))}
    </div>
  )
}
