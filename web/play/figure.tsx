import type { Figure } from '../../shared/generators.ts'

export function ClockFace({ h, m, className }: { h: number; m: number; className?: string }) {
  const hand = (deg: number, len: number, w: number) => <line x1="0" y1="0" x2={Math.sin((deg * Math.PI) / 180) * len} y2={-Math.cos((deg * Math.PI) / 180) * len} stroke="var(--color-ink)" strokeWidth={w} strokeLinecap="round" />
  return (
    <svg viewBox="-52 -52 104 104" className={className} role="img" aria-label="Gambar jam">
      <circle r="49" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="2.5" />
      {Array.from({ length: 60 }, (_, i) => <line key={i} x1="0" y1="-46" x2="0" y2={i % 5 ? -44 : -41} stroke="var(--color-ink)" strokeWidth={i % 5 ? 0.6 : 1.5} transform={`rotate(${i * 6})`} />)}
      {Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) * Math.PI) / 6; return <text key={i} x={Math.sin(a) * 34} y={-Math.cos(a) * 34} fontSize="9" textAnchor="middle" dominantBaseline="central" fill="var(--color-ink)">{i + 1}</text> })}
      {hand((h % 12) * 30 + m / 2, 22, 4)}{hand(m * 6, 33, 2.5)}<circle r="3" fill="var(--color-ink)" />
    </svg>
  )
}
export function QuestionFigure({ figure }: { figure: Figure }) {
  if (figure.kind === 'image') return <img src={figure.url} alt="Gambar soal" className="h-[13em] max-h-[34vh] min-h-0 object-contain" />
  if (figure.kind === 'clock') return <ClockFace h={figure.h} m={figure.m} className="h-[11em] max-h-[32vh]" />
  return <div className="grid grid-cols-5 gap-[0.2em] text-[3em] leading-none" role="img" aria-label="Kumpulan gambar untuk dihitung">{Array.from({ length: figure.n }, (_, i) => <span key={i}>{figure.emoji}</span>)}</div>
}
