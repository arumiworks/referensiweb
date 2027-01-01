import type { ReactNode } from 'react'
import { Button } from '../ui/button.tsx'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '../ui/sheet.tsx'

/** From shadcn studio Pro: `sheet-02`, the one from the right. The form is gone, the text scrolls, and the only way out is large and at the bottom, where a pupil reaches it. */
export const SideSheet = ({
  trigger,
  title,
  about,
  children,
  open,
  onOpenChange,
}: {
  trigger?: ReactNode
  title: string
  about?: string
  children: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) => (
  <Sheet {...(open === undefined ? {} : { open })} {...(onOpenChange ? { onOpenChange } : {})}>
    {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
    <SheetContent {...(about ? {} : { 'aria-describedby': undefined })}>
      <SheetHeader>
        <SheetTitle>{title}</SheetTitle>
        {about && <SheetDescription>{about}</SheetDescription>}
      </SheetHeader>
      <div className="min-h-0 flex-1 overflow-y-auto px-12 pb-8 text-[1.75rem] leading-relaxed text-foreground">{children}</div>
      <SheetFooter>
        <SheetClose asChild>
          <Button className="w-full">Tutup</Button>
        </SheetClose>
      </SheetFooter>
    </SheetContent>
  </Sheet>
)
