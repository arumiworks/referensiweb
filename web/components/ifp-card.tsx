import { Link } from 'react-router'
import { MODES } from '../../shared/modes.ts'
import type { Preview } from '../../shared/preview.ts'
import { gradeLabel, SUBJECTS } from '../../shared/subjects.ts'
import type { IfpCard } from '../lib/api.ts'

const TINT = ['#cfe8ff', '#ffe0d4', '#d7f0e3', '#ffefc2', '#e4e0ff'] as const
const INK = ['#1b58bf', '#a83c25', '#12705f', '#855a00', '#5b3fc4'] as const
export const tintOf = (id: string) => [...id].reduce((h, c) => h + c.charCodeAt(0), 0) % TINT.length

/** Cover, model still, or three paper slips. DESIGN.md, section 7. */
export function PreviewArt({ preview, id = '', large = false }: { preview: Preview; id?: string; large?: boolean }) {
  if (preview.kind === 'image') return <img src={preview.url} alt="" loading="lazy" className="size-full object-contain" />
  const n = tintOf(id)
  return (
    <div className="relative size-full" style={{ background: TINT[n] }}>
      {preview.words.map((w, i) => (
        <span
          key={w}
          className={`absolute rounded-lg bg-[#fff7ea] font-display font-bold shadow-[0_0.25rem_0_#e6d8c3] ${large ? 'px-6 py-3 text-[2.25rem]' : 'px-4 py-2 text-[1.5rem]'}`}
          style={{ color: INK[n], left: `${10 + i * 8}%`, top: `${16 + i * 22}%`, transform: `rotate(${[-7, 5, -3][i]}deg)` }}
        >
          {w}
        </span>
      ))}
    </div>
  )
}
export function Card({ i }: { i: IfpCard }) {
  return (
    <Link
      to={`/ifp/${i.id}`}
      className="flex h-full flex-col rounded-2xl border-[3px] border-border bg-card p-2 pb-3 text-card-foreground no-underline shadow-[0_0.5rem_0_var(--border)]"
    >
      <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#fff7ea] p-2" aria-hidden="true">
        <PreviewArt preview={i.preview} id={i.id} />
      </div>
      <h3 className="mt-2 line-clamp-2 px-3 font-display text-[1.875rem] leading-[1.1] font-bold">{i.title}</h3>
      <p className="truncate px-3 text-[1.25rem] text-muted-foreground">
        {SUBJECTS[i.subject].name}, {gradeLabel(i.grades)}, {i.modes.length === 1 ? MODES[i.modes[0]!].name : `${i.modes.length} cara bermain`}
      </p>
    </Link>
  )
}
