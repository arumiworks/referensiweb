import type { ReactNode } from 'react'
import { Link } from 'react-router'

/** From shadcn studio Pro: the grid, the card and the empty place of `category-filter-07`. Badges, heart, price and the button in the card are gone: the whole card is the button. */
export interface MediaCard {
  id: string
  to: string
  title: string
  line: string
  picture: ReactNode
}
const PLACES = 8

export const MediaGrid = ({ items, loading = false }: { items: readonly MediaCard[]; loading?: boolean }) => (
  <ul aria-busy={loading} className="grid min-h-0 flex-1 grid-cols-4 grid-rows-2 gap-x-6 gap-y-5">
    {loading && !items.length
      ? Array.from({ length: PLACES }, (_, i) => <li key={i} className="rounded-2xl bg-muted" />)
      : items.slice(0, PLACES).map((m) => (
          <li key={m.id} className="min-h-0">
            <Link
              to={m.to}
              className="flex h-full flex-col rounded-2xl border-[3px] border-border bg-card p-2 pb-3 text-card-foreground no-underline shadow-[0_0.5rem_0_var(--border)] outline-none active:translate-y-1.5 active:shadow-[0_0.125rem_0_var(--border)] focus-visible:ring-4 focus-visible:ring-ring"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg" aria-hidden="true">
                {m.picture}
              </div>
              <h3 className="mt-2 line-clamp-2 flex flex-1 items-center px-3 font-display text-[1.875rem] leading-[1.1] font-bold">{m.title}</h3>
              <p className="line-clamp-2 px-3 text-[1.25rem] leading-tight text-muted-foreground">{m.line}</p>
            </Link>
          </li>
        ))}
  </ul>
)
/** Nothing fits the filters, or the list did not load. */
export const MediaEmpty = ({ title, body, action }: { title: string; body: string; action?: ReactNode }) => (
  <div
    role="status"
    className="grid min-h-0 flex-1 place-content-center justify-items-center gap-4 rounded-2xl border-[3px] border-dashed border-input p-16 text-center"
  >
    <p className="font-display text-[2.75rem] leading-tight font-extrabold text-foreground">{title}</p>
    <p className="max-w-[48rem] text-[1.75rem] leading-snug text-muted-foreground">{body}</p>
    {action && <div className="mt-6">{action}</div>}
  </div>
)
