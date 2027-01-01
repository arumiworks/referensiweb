import type { ReactNode } from 'react'
import { ToggleGroup, ToggleGroupItem } from '../ui/toggle-group.tsx'

/** From shadcn studio Pro: the filter column and the grid of ranges in `category-filter-07`. Price, rating and search boxes are gone, a panel needs large fields to press. */
export interface FilterRailProps {
  brand: ReactNode
  /** '' is every class. '0' is PAUD. */
  grade: string
  onGrade: (grade: string) => void
  /** The subjects with the most media for this class, four at most. '' is every subject. */
  subjects: readonly { id: string; name: string }[]
  subject: string
  onSubject: (subject: string) => void
  /** Opens the sheet with every subject. */
  onMore: () => void
}
const ALL = 'semua',
  MORE = 'lainnya'
const LABEL = 'mt-7 mb-3 text-[1.625rem] leading-none text-muted-foreground',
  PLACE = 'min-h-16 justify-start whitespace-normal border-transparent bg-transparent px-5 text-left leading-tight'

export function FilterRail({ brand, grade, onGrade, subjects, subject, onSubject, onMore }: FilterRailProps) {
  const four = subjects.slice(0, 4),
    listed = !subject || four.some((s) => s.id === subject)
  return (
    <aside aria-label="Saringan" className="flex h-full w-96 shrink-0 flex-col border-r-[3px] border-border bg-card px-10 pt-10 pb-6">
      {brand}
      <p id="saring-kelas" className={LABEL}>
        Kelas
      </p>
      {/* A press on the chosen class takes it away again. */}
      <ToggleGroup type="single" aria-labelledby="saring-kelas" className="grid-cols-3" value={grade} onValueChange={onGrade}>
        <ToggleGroupItem value="0" className="col-span-3 min-h-18 font-display">
          PAUD
        </ToggleGroupItem>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
          <ToggleGroupItem key={g} value={`${g}`} aria-label={`Kelas ${g}`} className="min-h-18 font-display">
            {g}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p id="saring-mapel" className={LABEL}>
        Mata pelajaran
      </p>
      <ToggleGroup
        type="single"
        aria-labelledby="saring-mapel"
        className="gap-3"
        value={listed ? subject || ALL : MORE}
        onValueChange={(v) => {
          if (v === MORE || (!v && !listed)) onMore()
          else onSubject(v === ALL ? '' : v)
        }}
      >
        <ToggleGroupItem value={ALL} className={PLACE}>
          Semua mapel
        </ToggleGroupItem>
        {four.map((s) => (
          <ToggleGroupItem key={s.id} value={s.id} className={PLACE}>
            {s.name}
          </ToggleGroupItem>
        ))}
        <ToggleGroupItem value={MORE} className={PLACE}>
          Lainnya
        </ToggleGroupItem>
      </ToggleGroup>
    </aside>
  )
}
