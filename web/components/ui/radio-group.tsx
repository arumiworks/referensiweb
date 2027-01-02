import { RadioGroup as Group } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.ts'

export const RadioGroup = ({ className, ...rest }: ComponentProps<typeof Group.Root>) => (
  <Group.Root data-slot="radio-group" className={cn('grid', className)} {...rest} />
)
/** The whole tile is the button, so there is no small round mark to aim at. */
export const RadioGroupTile = ({ className, ...rest }: ComponentProps<typeof Group.Item>) => (
  <Group.Item
    data-slot="radio-group-item"
    className={cn(
      'rounded-lg border-[3px] border-border bg-card text-card-foreground shadow-[0_0.5rem_0_var(--border)] outline-none select-none active:translate-y-1.5 active:shadow-[0_0.125rem_0_var(--border)] focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background data-[state=checked]:border-primary data-[state=checked]:shadow-[0_0_0_0.25rem_var(--primary)]',
      className,
    )}
    {...rest}
  />
)
