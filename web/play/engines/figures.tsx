import type { ReactNode } from 'react'
import { SHAPES, TEAMS } from '../teams.tsx'

/** The four team characters. Their looks are fixed in visuals/MASTER.md, so change both together. */
const INK = '#2b1d1a'
const CAST: { skin: string; back?: ReactNode; front: ReactNode }[] = [
  // Bima: short curls
  { skin: '#a86b43', front: <g fill={INK}>{[[19, 12, 5.5], [24, 6.5, 6], [31, 4.5, 6], [37.5, 7.5, 5.5], [41, 13, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g> },
  // Zahra: light blue hijab and long sleeves
  { skin: '#e0ac7e', front: <><path fillRule="evenodd" d="M30 1.5C20 1.5 15 9 15.5 19c.3 7-1 12-3.5 17 11 6.5 25 6.5 36 0-2.5-5-3.8-10-3.5-17C45 9 40 1.5 30 1.5ZM30 8c6 0 9.5 4.5 9.5 10S35.5 28 30 28s-9.5-4.5-9.5-10S24 8 30 8Z" fill="#a9d5ff" /><path d="M20.5 28q9.5 8 19 0" stroke="#7fb4e6" strokeWidth="1.2" strokeLinecap="round" fill="none" /></> },
  // Togar: straight fringe and round glasses
  { skin: '#c98a5b', front: <><path d="M17 17q-2-14 13-15 15 1 13 15l-3-7-5 3-3-4-5 4-4-3z" fill={INK} /><g fill="none" stroke={INK} strokeWidth="1.3"><circle cx="25" cy="17.5" r="3.6" /><circle cx="35" cy="17.5" r="3.6" /><path d="M28.6 17.500h2.8" /></g></> },
  // Nona: two curly puffs
  { skin: '#7d4a30', back: <g fill={INK}><circle cx="16" cy="7" r="7.5" /><circle cx="44" cy="7" r="7.5" /></g>, front: <path d="M17.5 15a12.5 12.5 0 0 1 25 0q-5-6-12.5-6t-12.5 6" fill={INK} /> },
]
/** Flat player used by every race, so all games look like one family. */
export function Player({ team, className, arms = 'down', sack }: { team: number; className?: string; arms?: 'down' | 'pull' | 'climb' | 'cheer'; sack?: boolean }) {
  const c = TEAMS[team]!.color, { skin, back, front } = CAST[team]!
  const sleeve = team === 1, arm = { stroke: sleeve ? c : skin, strokeWidth: 6, strokeLinecap: 'round' as const, fill: 'none' }
  return (
    <svg viewBox="0 -4 60 104" className={className} aria-hidden="true">
      {back}
      {!sack && <><path d="M24 64 22 90M36 64l2 26" stroke="#393939" strokeWidth="8" strokeLinecap="round" /><path d="M18 95h8M35 95h8" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><path d="M18 97h8M35 97h8" stroke="#8d8d8d" strokeWidth="1.5" strokeLinecap="round" /></>}
      <path d="M30 26v8" stroke={skin} strokeWidth="8" />
      <rect x="16" y="31" width="28" height="37" rx="9" fill={c} />
      {arms === 'down' && <path d="M19 38 12 55M41 38l7 17" {...arm} />}
      {arms === 'pull' && <path d="M22 39 52 46M38 39l16 7" {...arm} />}
      {arms === 'cheer' && <path d="M19 38 9 14M41 38l10-24" {...arm} />}
      {arms === 'climb' && <path d="M20 38 27 9M40 38 33 9" {...arm} />}
      {sleeve && <g fill={skin}>{{ down: [[11.5, 56], [48.5, 56]], pull: [[53, 46], [55, 46]], climb: [[27, 8], [33, 8]], cheer: [[9, 13], [51, 13]] }[arms].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.2" />)}</g>}
      <circle cx="30" cy="17" r="12.5" fill={skin} />
      {front}
      <g fill={INK}><circle cx="25" cy="17.5" r="1.5" /><circle cx="35" cy="17.5" r="1.5" /></g>
      <path d="M26.5 22.500q3.5 3.2 7 0" stroke={INK} strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <g fill="#ff8f7a" opacity=".45"><circle cx="23" cy="21.5" r="1.9" /><circle cx="37" cy="21.5" r="1.9" /></g>
      {sack && <path d="M13 57q17 7 34 0l3 36q-20 7-40 0z" fill="#d9b98c" stroke="#a37e4f" strokeWidth="2" />}
      <g transform="translate(21.5 42) scale(.7)" fill="#fff">{SHAPES[team]}</g>
    </svg>
  )
}
