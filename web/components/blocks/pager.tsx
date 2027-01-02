import { Icon } from '../icon.tsx'
import { Button } from '../ui/button.tsx'

/** From shadcn studio Pro: `pagination-12`, the one without page numbers. Two large buttons and where you are. Both keep their place on the first and the last page. */
export const Pager = ({ page, pages, onPage, label }: { page: number; pages: number; onPage: (page: number) => void; label: string }) => (
  <nav aria-label={label} className="flex w-full items-center justify-between">
    <Button disabled={page <= 1} onClick={() => onPage(page - 1)}>
      <Icon name="back" size="2.5rem" />
      Sebelumnya
    </Button>
    <p aria-live="polite" className="text-[2rem] font-semibold text-foreground">
      {page} dari {pages}
    </p>
    <Button disabled={page >= pages} onClick={() => onPage(page + 1)}>
      <Icon name="next" size="2.5rem" />
      Berikutnya
    </Button>
  </nav>
)
