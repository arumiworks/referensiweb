import { ToggleGroup as Group } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.ts'

export const ToggleGroup = ({ className, ...rest }: ComponentProps<typeof Group.Root>) => (
  <Group.Root data-slot="toggle-group" className={cn('grid gap-3.5', className)} {...rest} />
)
export const ToggleGroupItem = ({ className, ...rest }: ComponentProps<typeof Group.Item>) => (
  <Group.Item
    data-slot="toggle-group-item"
    className={cn(
      'flex min-h-16 items-center justify-center rounded-md border-[3px] border-border bg-background px-3 text-[1.75rem] font-bold text-foreground outline-none select-none focus-visible:ring-4 focus-visible:ring-ring data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground',
      className,
    )}
    {...rest}
  />
)
