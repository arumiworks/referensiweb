import { Dialog } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.ts'

export const Sheet = Dialog.Root,
  SheetTrigger = Dialog.Trigger,
  SheetClose = Dialog.Close
/** From the right, 960 px wide. It slides in, and with motion paused it is simply there. */
export function SheetContent({ className, children, ...rest }: ComponentProps<typeof Dialog.Content>) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay data-slot="sheet-overlay" className="fixed inset-0 z-50 bg-foreground/45 transition-opacity duration-200 starting:opacity-0" />
      <Dialog.Content
        data-slot="sheet-content"
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex w-[60rem] max-w-full flex-col bg-background outline-none transition-transform duration-300 ease-out starting:translate-x-full',
          className,
        )}
        {...rest}
      >
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  )
}
export const SheetHeader = ({ className, ...rest }: ComponentProps<'div'>) => (
  <div data-slot="sheet-header" className={cn('flex flex-col gap-2 px-12 pt-12 pb-6', className)} {...rest} />
)
export const SheetFooter = ({ className, ...rest }: ComponentProps<'div'>) => (
  <div data-slot="sheet-footer" className={cn('border-t-[3px] border-border px-12 pt-6 pb-10', className)} {...rest} />
)
export const SheetTitle = ({ className, ...rest }: ComponentProps<typeof Dialog.Title>) => (
  <Dialog.Title data-slot="sheet-title" className={cn('font-display text-[3.25rem] leading-tight font-extrabold text-foreground', className)} {...rest} />
)
export const SheetDescription = ({ className, ...rest }: ComponentProps<typeof Dialog.Description>) => (
  <Dialog.Description data-slot="sheet-description" className={cn('text-[1.75rem] leading-snug text-muted-foreground', className)} {...rest} />
)
