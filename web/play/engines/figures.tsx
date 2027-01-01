import type { ReactNode } from 'react'
import { SHAPES, TEAMS } from '../teams.tsx'

/** The four team characters. Their looks are fixed in visuals/MASTER.md, so change both together. */
const INK = '#2b1d1a'
const CREAM = '#fff7ea'
const CAST: { skin: string; back?: ReactNode; front: ReactNode }[] = [
  {
    skin: '#a86b43',
    front: (
      <g fill={INK}>
        {[
          [22, 16, 7],
          [30, 10, 8],
          [40, 9, 8],
          [48, 14, 7],
          [52, 22, 6],
          [18, 22, 6],
        ].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
    ),
  },
  {
    skin: '#e0ac7e',
    front: (
      <>
        <path d="M35 8c-14 0-20 12-19 26 1 10-2 16-6 22 14 8 36 8 50 0-4-6-7-12-6-22 1-14-5-26-19-26Z" fill="#a9d5ff" />
        <ellipse cx="35" cy="30" rx="13" ry="14" fill="#e0ac7e" />
      </>
    ),
  },
  {
    skin: '#c98a5b',
    front: (
      <>
        <path d="M18 26q-1-18 17-19 18 1 17 19l-4-8-6 4-4-5-6 5-5-4z" fill={INK} />
        <g fill="none" stroke={INK} strokeWidth="1.6">
          <circle cx="28" cy="30" r="4.2" />
          <circle cx="42" cy="30" r="4.2" />
          <path d="M32.2 30h5.6" />
        </g>
      </>
    ),
  },
  {
    skin: '#7d4a30',
    back: (
      <g fill={INK}>
        <circle cx="16" cy="16" r="10" />
        <circle cx="54" cy="16" r="10" />
      </g>
    ),
    front: <path d="M18 26a17 17 0 0 1 34 0q-7-8-17-8t-17 8" fill={INK} />,
  },
]

/** Paper player used by every race. About three heads tall, cream edge, mitten hands. */
export function Player({
  team,
  className,
  arms = 'down',
  sack,
}: {
  team: number
  className?: string
  arms?: 'down' | 'pull' | 'climb' | 'cheer'
  sack?: boolean
}) {
  const c = TEAMS[team]!.color,
    { skin, back, front } = CAST[team]!
  const sleeve = team === 1
  const hand = (x: number, y: number) => <ellipse cx={x} cy={y} rx="5.2" ry="4.4" fill={skin} stroke={CREAM} strokeWidth="2.2" />
  const arm = (d: string) => <path d={d} stroke={sleeve ? c : skin} strokeWidth="9" strokeLinecap="round" fill="none" />
  return (
    <svg viewBox="0 0 70 118" className={className} aria-hidden="true">
      <g stroke={CREAM} strokeWidth="3.2" strokeLinejoin="round" paintOrder="stroke">
        {back}
        {!sack && (
          <>
            <path d="M28 78v22M42 78v22" stroke="#3d3a42" strokeWidth="9" strokeLinecap="round" />
            <path d="M22 102h12M38 102h12" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
          </>
        )}
        <path d="M35 46v8" stroke={skin} strokeWidth="10" />
        <rect x="16" y="50" width="38" height="32" rx="12" fill={c} />
        {arms === 'down' && (
          <>
            {arm('M20 58 12 74')}
            {arm('M50 58l8 16')}
            {hand(11, 76)}
            {hand(59, 76)}
          </>
        )}
        {arms === 'pull' && (
          <>
            {arm('M24 58 58 66')}
            {arm('M46 58l16 8')}
            {hand(60, 67)}
            {hand(64, 67)}
          </>
        )}
        {arms === 'cheer' && (
          <>
            {arm('M20 58 10 28')}
            {arm('M50 58l10-30')}
            {hand(9, 26)}
            {hand(61, 26)}
          </>
        )}
        {arms === 'climb' && (
          <>
            {arm('M22 58 28 22')}
            {arm('M48 58 42 22')}
            {hand(28, 20)}
            {hand(42, 20)}
          </>
        )}
        <circle cx="35" cy="30" r="18" fill={skin} />
        {front}
        <g fill={INK} stroke="none">
          <circle cx="28.5" cy="30" r="2" />
          <circle cx="41.5" cy="30" r="2" />
        </g>
        <path d="M30 36.5q5 4 10 0" stroke={INK} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <g fill="#ff8f7a" opacity=".5" stroke="none">
          <circle cx="25" cy="35" r="2.4" />
          <circle cx="45" cy="35" r="2.4" />
        </g>
        {sack && <path d="M14 74q21 8 42 0l4 36q-25 8-50 0z" fill="#d9b98c" />}
        <g transform="translate(27 58) scale(.68)" fill="#fff" stroke="none">
          {SHAPES[team]}
        </g>
      </g>
    </svg>
  )
}
