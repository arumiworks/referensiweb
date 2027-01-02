import type { ReactNode } from 'react'
import { Icon } from '../icon.tsx'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion.tsx'

/** From shadcn studio Pro: `accordion-08`, a title with a second line. The round icon in front of each title is gone, and one arrow that turns replaces plus and minus. */
export interface TopicRow {
  id: string
  title: string
  line: string
  content: ReactNode
}
export const TopicList = ({ rows, first }: { rows: readonly TopicRow[]; first?: string }) => (
  <Accordion type="single" collapsible {...(first ? { defaultValue: first } : {})}>
    {rows.map((r) => (
      <AccordionItem key={r.id} value={r.id}>
        <AccordionTrigger>
          <span className="flex min-w-0 flex-1 flex-col">
            <span>{r.title}</span>
            <span className="text-[1.5rem] font-semibold text-muted-foreground">{r.line}</span>
          </span>
          <Icon name="forward" size="2.5rem" className="shrink-0 rotate-180 group-data-[state=open]:rotate-0" />
        </AccordionTrigger>
        <AccordionContent>{r.content}</AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
)
