import ArrowRight from '@carbon/icons-react/es/ArrowRight'
import { Link } from 'react-router'
import { MODES } from '../../shared/modes.ts'
import { SUBJECTS, gradeLabel } from '../../shared/subjects.ts'
import type { Preview } from '../../shared/preview.ts'
import type { IfpCard } from '../lib/api.ts'
import { LAB_ART } from './lab-art.tsx'

/** The card shows a piece of the real content, not a decoration. */
export function PreviewArt({ preview }: { preview: Preview }) {
  const p = preview
  if (p.kind === 'image') return <img src={p.url} alt="" loading="lazy" className="size-full object-cover" />
  if ('name' in p) return <svg viewBox="0 0 120 60" className="h-full w-full" fill="none" stroke="#161616" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{LAB_ART[p.name]}</svg>
  if (p.kind === 'question') return <div className="flex h-full w-full flex-col justify-center gap-2"><p className="line-clamp-2 text-center text-[15px] leading-tight">{p.q}</p><div className="grid grid-cols-2 gap-1.5">{p.options.slice(0, 4).map((o) => <span key={o} className="truncate bg-surface px-2 py-1 text-xs">{o}</span>)}</div></div>
  if (p.kind === 'groups') return <div className="grid h-full w-full grid-cols-2 gap-2">{p.groups.map((g) => <div key={g.name} className="overflow-hidden bg-surface p-2"><p className="truncate text-xs font-medium">{g.name}</p>{g.items.map((x) => <p key={x} className="mt-1 truncate bg-muted px-1.5 text-xs">{x}</p>)}</div>)}</div>
  if (p.kind === 'terms') return <div className="grid h-full w-full content-center gap-1.5">{p.terms.map((t) => <p key={t.term} className="grid grid-cols-[2fr_3fr] gap-1.5 text-xs"><span className="truncate bg-ink px-2 py-1 text-on-ink">{t.term}</span><span className="truncate bg-surface px-2 py-1">{t.meaning}</span></p>)}</div>
  return <ol className="grid h-full w-full content-center gap-1.5">{p.steps.map((s, i) => <li key={s} className="flex gap-2 truncate bg-surface px-2 py-1 text-xs"><b>{i + 1}</b><span className="truncate">{s}</span></li>)}</ol>
}
export function Card({ i }: { i: IfpCard }) {
  return (
    <Link to={`/ifp/${i.id}`} className="cds--tile cds--tile--clickable group flex h-full flex-col p-0!">
      <div className={i.preview.kind === 'image' ? 'h-44' : 'grid h-44 place-items-center p-4 pb-0'} aria-hidden="true"><PreviewArt preview={i.preview} /></div>
      <div className="flex flex-1 flex-col p-4">
        <p className="type-help text-muted-foreground">{SUBJECTS[i.subject].name}, {gradeLabel(i.grades)}</p>
        <h3 className="type-group mt-1 text-ink">{i.title}</h3>
        <p className="type-body mt-2 line-clamp-2 text-muted-foreground">{i.summary}</p>
        <p className="type-body mt-auto flex items-end justify-between gap-3 pt-6 text-ink">{i.modes.length === 1 ? MODES[i.modes[0]!].name : `${i.modes.length} cara bermain`}<ArrowRight size={20} className="shrink-0 text-action" /></p>
      </div>
    </Link>
  )
}
export const CardSkeleton = () => <div className="cds--skeleton__placeholder h-[336px]! w-full!" />
