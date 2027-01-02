import { Link, useSearchParams } from 'react-router'
import { PageMessage } from '../components/blocks/page-message.tsx'
import { Icon } from '../components/icon.tsx'
import { Button } from '../components/ui/button.tsx'
import type { CurriculumRow } from '../lib/api.ts'
import { useApi, useTitle } from '../lib/api.ts'

export default function Curriculum() {
  useTitle('Kurikulum')
  const { data, error, retry } = useApi<{ items: CurriculumRow[] }>('/curriculum')
  const [params, setParams] = useSearchParams()
  if (error) return <PageMessage title="Kurikulum belum bisa dimuat" body={error.message} action={<Button onClick={retry}>Coba lagi</Button>} />
  if (!data) return <p className="grid h-dvh place-items-center bg-background text-[1.75rem] text-muted-foreground">Memuat kurikulum</p>
  const subjects = [...new Map(data.items.map((r) => [r.code, r.name])).entries()]
    .map(([code, name]) => ({
      code,
      name,
      rows: data.items.filter((r) => r.code === code),
      linked: data.items.filter((r) => r.code === code).reduce((s, r) => s + r.linked, 0),
    }))
    .sort((a, b) => b.linked - a.linked || a.name.localeCompare(b.name, 'id'))
  const chosen = subjects.find((s) => s.code === params.get('mapel')) ?? subjects[0]!
  return (
    <div className="flex min-h-dvh bg-background text-foreground">
      <aside aria-label="Mata pelajaran" className="sticky top-0 flex h-dvh w-96 shrink-0 flex-col border-r-[3px] border-border bg-card px-8 py-8">
        <Link to="/" className="font-display text-[2rem] font-extrabold no-underline">
          Pusat IFP
        </Link>
        <p className="mt-8 mb-3 text-[1.625rem] text-muted-foreground">Mata pelajaran</p>
        <nav className="grid min-h-0 flex-1 content-start gap-2 overflow-y-auto pb-3 [mask-image:linear-gradient(to_bottom,#000_calc(100%-1.5rem),transparent)]">
          {subjects.map((s) => (
            <button
              key={s.code}
              type="button"
              className={`min-h-16 rounded-xl border-[3px] px-5 text-left font-display text-[1.35rem] leading-tight font-bold ${s.code === chosen.code ? 'border-primary bg-primary text-primary-foreground' : 'border-transparent'}`}
              onClick={() => setParams({ mapel: s.code }, { replace: true })}
            >
              {s.name}
            </button>
          ))}
        </nav>
        <p className="pt-3 text-[1.25rem] leading-snug text-muted-foreground">Geser untuk mata pelajaran lain.</p>
        <div className="pt-6">
          <Button asChild>
            <Link to="/">
              <Icon name="return" size="2rem" />
              Katalog
            </Link>
          </Button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-12 py-10">
        <h1 className="font-display text-[2.75rem] leading-none font-extrabold">Kurikulum</h1>
        <p className="mt-4 max-w-[48rem] text-[1.75rem] leading-snug text-muted-foreground">
          Pilih mata pelajaran dan kelas. Angkanya menunjukkan topik yang sudah punya media dari seluruh topik.
        </p>
        <h2 className="mt-10 font-display text-[2.25rem] font-bold">{chosen.name}</h2>
        <div className="mt-6 grid grid-cols-3 gap-5">
          {chosen.rows
            .sort((a, b) => a.grade - b.grade)
            .map((c) => (
              <Link
                key={c.id}
                to={`/kurikulum/${c.id}`}
                className="flex min-h-28 flex-col justify-center rounded-2xl border-[3px] border-border bg-card px-6 no-underline shadow-[0_0.5rem_0_var(--border)]"
              >
                <span className="font-display text-[2rem] font-bold">Kelas {c.grade}</span>
                <span className="text-[1.5rem] text-muted-foreground">
                  {c.linked} dari {c.topics} topik
                </span>
              </Link>
            ))}
        </div>
      </main>
    </div>
  )
}
