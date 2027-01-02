import { Icon } from '../icon.tsx'

/** From shadcn studio Pro: `input-37`. The key hint is gone, and the browser's own small cross makes room for one that a finger can hit. */
export const SearchField = ({ value, onChange, label = 'Cari media' }: { value: string; onChange: (value: string) => void; label?: string }) => (
  <div
    role="search"
    className="flex h-19 w-[24.5rem] items-center gap-4 rounded-xl border-[3px] border-input bg-card pl-6 focus-within:ring-4 focus-within:ring-ring"
  >
    <Icon name="search" size="2.25rem" className="shrink-0 text-muted-foreground" />
    <input
      type="search"
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-full min-w-0 flex-1 bg-transparent text-[1.75rem] font-semibold text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:appearance-none"
    />
    {value && (
      <button
        type="button"
        aria-label="Kosongkan pencarian"
        onClick={() => onChange('')}
        className="grid size-16 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring"
      >
        <Icon name="close" size="2rem" />
      </button>
    )}
  </div>
)
