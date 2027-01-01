import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.ts'

/** A solid lower edge, which shrinks at once under the finger. One `main` button in a view. DESIGN.md, section 4. */
export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-4 rounded-xl font-display font-bold whitespace-nowrap select-none outline-none active:translate-y-1.5 focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45',
  {
    variants: {
      variant: {
        main: 'bg-primary text-primary-foreground shadow-[0_0.5rem_0_var(--primary-edge)] active:shadow-[0_0.125rem_0_var(--primary-edge)]',
        quiet: 'border-[3px] border-input bg-card text-card-foreground shadow-[0_0.5rem_0_var(--border)] active:shadow-[0_0.125rem_0_var(--border)]',
      },
      size: { default: 'h-19 px-7 text-[1.75rem]', large: 'h-23 px-12 text-[2.75rem]', square: 'size-19' },
    },
    defaultVariants: { variant: 'quiet', size: 'default' },
  },
)
export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...rest
}: ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Tag = asChild ? Slot.Root : 'button'
  return <Tag data-slot="button" {...(asChild ? {} : { type: 'button' as const })} className={cn(buttonVariants({ variant, size }), className)} {...rest} />
}
