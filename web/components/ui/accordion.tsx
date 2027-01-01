import { Accordion as Group } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.ts'

export const Accordion = ({ className, ...rest }: ComponentProps<typeof Group.Root>) => (
  <Group.Root data-slot="accordion" className={cn('flex flex-col gap-4', className)} {...rest} />
)
export const AccordionItem = ({ className, ...rest }: ComponentProps<typeof Group.Item>) => (
  <Group.Item data-slot="accordion-item" className={cn('rounded-xl border-[3px] border-border bg-card text-card-foreground', className)} {...rest} />
)
export const AccordionTrigger = ({ className, ...rest }: ComponentProps<typeof Group.Trigger>) => (
  <Group.Header className="flex">
    <Group.Trigger
      data-slot="accordion-trigger"
      className={cn(
        'group flex min-h-22 flex-1 items-center gap-6 rounded-xl px-7 py-4 text-left text-[1.75rem] leading-snug font-bold outline-none select-none focus-visible:ring-4 focus-visible:ring-ring',
        className,
      )}
      {...rest}
    />
  </Group.Header>
)
export const AccordionContent = ({ className, ...rest }: ComponentProps<typeof Group.Content>) => (
  <Group.Content data-slot="accordion-content" className={cn('px-7 pb-7', className)} {...rest} />
)
