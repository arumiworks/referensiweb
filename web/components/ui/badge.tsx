import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.ts'
export const Badge = ({ className, solid, ...p }: ComponentProps<'span'> & { solid?: boolean }) =>
  <span data-slot="badge" className={cn('inline-flex items-center rounded-sm px-2 py-0.5 text-xs leading-normal font-medium', solid ? 'bg-primary text-on-primary' : 'bg-muted text-primary', className)} {...p} />
