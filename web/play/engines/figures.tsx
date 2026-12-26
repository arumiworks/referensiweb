import { TEAMS, TeamShape } from '../teams.tsx'

/** Flat player figure used by every race, so all games look like one family. */
export function Player({ team, className, arms = 'down', sack }: { team: number; className?: string; arms?: 'down' | 'pull' | 'climb'; sack?: boolean }) {
  const c = TEAMS[team]!.color
  return (
    <svg viewBox="0 0 60 100" className={className} aria-hidden="true">
      <circle cx="30" cy="15" r="11" fill="#d9a066" /><path d="M18.5 13a11.5 11.5 0 0 1 23 0q-11-5-23 0" fill="#0a0a0a" />
      {!sack && <path d="M23 62 21 95M37 62l2 33" stroke="#0a0a0a" strokeWidth="8" strokeLinecap="round" />}
      <rect x="17" y="28" width="26" height="38" rx="6" fill={c} />
      {arms === 'down' && <path d="M19 34 11 54M41 34l8 20" stroke="#d9a066" strokeWidth="6" strokeLinecap="round" />}
      {arms === 'pull' && <path d="M22 36 52 45M38 36l16 8" stroke="#d9a066" strokeWidth="6" strokeLinecap="round" />}
      {arms === 'climb' && <path d="M20 34 27 8M40 34 33 8" stroke="#d9a066" strokeWidth="6" strokeLinecap="round" />}
      {sack && <path d="M13 55q17 7 34 0l3 38q-20 7-40 0z" fill="#c9a77c" stroke="#8a6a3f" strokeWidth="2" />}
      <g transform="translate(22 38) scale(.67)"><TeamShape team={team} color="#fff" /></g>
    </svg>
  )
}
