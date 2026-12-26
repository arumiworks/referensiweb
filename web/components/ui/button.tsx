import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.ts'

export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-sm font-medium whitespace-nowrap transition-colors duration-150 disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-on-primary hover:bg-primary-hover',
        outline: 'border border-line-strong bg-surface text-primary hover:bg-muted',
        ghost: 'text-primary hover:bg-muted',
      },
      size: { default: 'h-12 px-6 text-base', sm: 'h-11 px-4 text-sm', icon: 'size-11' },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)
export function Button({ className, variant, size, asChild, ...props }: ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const C = asChild ? Slot.Root : 'button'
  return <C data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...(asChild ? {} : { type: 'button' as const })} {...props} />
}
