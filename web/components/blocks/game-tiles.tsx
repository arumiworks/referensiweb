import type { ReactNode } from 'react'
import { RadioGroup, RadioGroupTile } from '../ui/radio-group.tsx'

/** From shadcn studio Pro: the cards to choose from in `radio-group-13`, picture over name. The small round mark is gone: a thick blue edge says what is chosen. */
export interface GameTile {
  id: string
  name: string
  picture: ReactNode
}
/** Twelve places, four by three. Empty places stay empty, so nothing moves on the last page. */
export const GameTiles = ({ items, value, onChange, label }: { items: readonly GameTile[]; value: string; onChange: (id: string) => void; label: string }) => (
  <RadioGroup aria-label={label} value={value} onValueChange={onChange} className="min-h-0 flex-1 grid-cols-4 grid-rows-3 gap-5">
    {items.slice(0, 12).map((g) => (
      <RadioGroupTile key={g.id} value={g.id} aria-label={g.name} className="flex min-h-0 flex-col p-2">
        <span className="min-h-0 w-full flex-1 overflow-hidden rounded-md" aria-hidden="true">
          {g.picture}
        </span>
        <span className="flex h-14 w-full shrink-0 items-center justify-center font-display text-[1.75rem] leading-none font-bold">{g.name}</span>
      </RadioGroupTile>
    ))}
  </RadioGroup>
)
