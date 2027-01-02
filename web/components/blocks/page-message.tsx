import type { ReactNode } from 'react'
import { Icon } from '../icon.tsx'

/** From shadcn studio Pro: the text column of `error-page-05`. Its moving picture and the number 404 are gone. For a page that does not exist and for data that did not load. */
export const PageMessage = ({ title, body, action }: { title: string; body: string; action: ReactNode }) => (
  <div className="grid min-h-dvh place-content-center justify-items-center gap-5 bg-background px-16 text-center">
    <h1 className="max-w-[60rem] font-display text-[3.25rem] leading-tight font-extrabold text-foreground">{title}</h1>
    <p className="max-w-[48rem] text-[1.75rem] leading-snug text-muted-foreground">{body}</p>
    <div className="mt-8">{action}</div>
  </div>
)
/** From shadcn studio Pro: `alert-01`, one line with an icon. For "Belum diperiksa guru." */
export const NoticeLine = ({ children }: { children: ReactNode }) => (
  <p role="note" className="flex items-center gap-4 rounded-lg bg-accent px-6 py-4 text-[1.5rem] leading-snug font-semibold text-accent-foreground">
    <Icon name="notice" size="2.25rem" className="shrink-0" />
    {children}
  </p>
)
