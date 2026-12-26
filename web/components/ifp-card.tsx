import { Link } from 'react-router'
import { MODES } from '../../shared/modes.ts'
import { SUBJECTS, gradeLabel } from '../../shared/subjects.ts'
import type { Preview } from '../../shared/preview.ts'
import type { IfpCard } from '../lib/api.ts'
import { Badge } from './ui/badge.tsx'
import { LAB_ART } from './lab-art.tsx'

/** The card shows a piece of the real content, not a decoration. */
export function PreviewArt({ preview }: { preview: Preview }) {
  const p = preview
  if ('name' in p) return <svg viewBox="0 0 120 60" className="h-full w-full" fill="none" stroke="#0a0a0a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{LAB_ART[p.name]}</svg>
  if (p.kind === 'question') return <div className="flex h-full w-full flex-col justify-center gap-2"><p className="line-clamp-2 text-center text-[15px] leading-tight">{p.q}</p><div className="grid grid-cols-2 gap-1.5">{p.options.slice(0, 4).map((o) => <span key={o} className="truncate rounded-sm border border-line-strong bg-surface px-2 py-1 text-xs">{o}</span>)}</div></div>
  if (p.kind === 'groups') return <div className="grid h-full w-full grid-cols-2 gap-2">{p.groups.map((g) => <div key={g.name} className="overflow-hidden rounded-sm border border-dashed border-line-strong bg-surface p-2"><p className="truncate text-xs font-medium">{g.name}</p>{g.items.map((x) => <p key={x} className="mt-1 truncate rounded-sm bg-muted px-1.5 text-xs">{x}</p>)}</div>)}</div>
  if (p.kind === 'terms') return <div className="grid h-full w-full content-center gap-1.5">{p.terms.map((t) => <p key={t.term} className="grid grid-cols-[2fr_3fr] gap-1.5 text-xs"><span className="truncate rounded-sm bg-primary px-2 py-1 text-on-primary">{t.term}</span><span className="truncate rounded-sm border border-line-strong bg-surface px-2 py-1">{t.meaning}</span></p>)}</div>
  return <ol className="grid h-full w-full content-center gap-1.5">{p.steps.map((s, i) => <li key={s} className="flex gap-2 truncate rounded-sm border border-line-strong bg-surface px-2 py-1 text-xs"><b>{i + 1}</b><span className="truncate">{s}</span></li>)}</ol>
}
export function Card({ i }: { i: IfpCard }) {
  return (
    <Link to={`/ifp/${i.id}`} className="group flex h-full flex-col overflow-hidden rounded-md border border-line bg-surface transition-colors duration-150 hover:border-primary">
      <div className="grid h-36 place-items-center border-b border-line bg-muted p-4" aria-hidden="true"><PreviewArt preview={i.preview} /></div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="text-[13px] text-tertiary">{SUBJECTS[i.subject].name}, {gradeLabel(i.grades)}</p>
        <h3 className="text-xl">{i.title}</h3>
        <p className="line-clamp-2 text-[15px] text-secondary">{i.summary}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">{i.modes.slice(0, 2).map((m) => <Badge key={m}>{MODES[m].name}</Badge>)}{i.modes.length > 2 && <Badge>+{i.modes.length - 2} cara</Badge>}</div>
      </div>
    </Link>
  )
}
export const CardSkeleton = () => <div className="h-[330px] animate-pulse rounded-md border border-line bg-muted" />
