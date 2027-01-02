import { cn } from '../lib/cn.ts'

/** A team is always a colour plus a shape plus a name, never a colour alone. */
export const TEAMS = [
  { name: 'Tim Lingkaran', color: 'var(--color-team-1)', bg: 'bg-team-1', text: 'text-team-1', border: 'border-team-1' },
  { name: 'Tim Kotak', color: 'var(--color-team-2)', bg: 'bg-team-2', text: 'text-team-2', border: 'border-team-2' },
  { name: 'Tim Segitiga', color: 'var(--color-team-3)', bg: 'bg-team-3', text: 'text-team-3', border: 'border-team-3' },
  { name: 'Tim Wajik', color: 'var(--color-team-4)', bg: 'bg-team-4', text: 'text-team-4', border: 'border-team-4' },
] as const

/** Bare shapes on a 24 by 24 field, for use inside another drawing. */
export const SHAPES = [
  <circle key="0" cx="12" cy="12" r="9" />,
  <rect key="1" x="3.5" y="3.5" width="17" height="17" rx="1.5" />,
  <path key="2" d="M12 2.8 22 20.5H2z" />,
  <path key="3" d="M12 1.8 22.2 12 12 22.2 1.8 12z" />,
]
export const TeamShape = ({ team, className, color }: { team: number; className?: string; color?: string }) => (
  <svg viewBox="0 0 24 24" className={cn('size-[1.2em] shrink-0', className)} fill={color ?? TEAMS[team]!.color} aria-hidden="true">
    {SHAPES[team]}
  </svg>
)
export const TeamName = ({ team, score, active }: { team: number; score?: number | string; active?: boolean }) => (
  <span
    className={cn(
      'flex min-h-[2.6em] w-full items-center gap-[0.5em] rounded-full px-[0.8em] font-display font-bold text-white',
      TEAMS[team]!.bg,
      active && 'ring-4 ring-white/70',
    )}
  >
    <TeamShape team={team} color="#fff" />
    {TEAMS[team]!.name}
    {score !== undefined && <b className="tnum ml-auto font-extrabold">{score}</b>}
  </span>
)
