import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { MODES } from '../../shared/modes.ts'
import type { Subject } from '../../shared/subjects.ts'
import { gradeLabel, SUBJECTS } from '../../shared/subjects.ts'
import { FilterRail } from '../components/blocks/filter-rail.tsx'
import { MediaEmpty, MediaGrid } from '../components/blocks/media-grid.tsx'
import { Pager } from '../components/blocks/pager.tsx'
import { SearchField } from '../components/blocks/search-field.tsx'
import { SideSheet } from '../components/blocks/side-sheet.tsx'
import { Icon } from '../components/icon.tsx'
import { PreviewArt } from '../components/ifp-card.tsx'
import { Button } from '../components/ui/button.tsx'
import type { IfpCard } from '../lib/api.ts'
import { useApi, useTitle } from '../lib/api.ts'
import { useMotion } from '../lib/motion.tsx'
import { TeamShape } from '../play/teams.tsx'

type List = { total: number; page: number; pages: number; items: IfpCard[] }
type Meta = { subjects: { id: string; name: string; ifps: number }[] }
const KEYS = ['q', 'subject', 'level', 'grade', 'mode', 'page', 'topic']

export default function Home() {
  useTitle()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const [more, setMore] = useState(false)
  const { still, toggle } = useMotion()
  const set = (k: string, v: string) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p)
        if (v) n.set(k, v)
        else n.delete(k)
        if (k !== 'page') n.delete('page')
        return n
      },
      { replace: k !== 'page', preventScrollReset: true },
    )
  const mounted = useRef(false)
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    const t = setTimeout(() => set('q', q.trim()), 250)
    return () => clearTimeout(t)
  }, [q])
  const grade = params.get('grade') ?? ''
  const query = new URLSearchParams([...params].filter(([k]) => KEYS.includes(k)))
  query.set('per', '8')
  const { data, error, loading, retry } = useApi<List>(`/ifp?${query}`)
  const { data: meta } = useApi<Meta>(`/meta${grade ? `?grade=${grade}` : ''}`)
  const subjects = [...(meta?.subjects ?? Object.entries(SUBJECTS).map(([id, s]) => ({ id, name: s.name, ifps: 0 })))].sort(
    (a, b) => b.ifps - a.ifps || a.name.localeCompare(b.name, 'id'),
  )
  const subject = params.get('subject') ?? ''
  const mode = params.get('mode') ?? ''
  const chosen = [grade === '0' ? 'PAUD' : grade ? `Kelas ${grade}` : '', subject ? SUBJECTS[subject as Subject]?.name : ''].filter(Boolean).join(', ')
  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <FilterRail
        brand={
          <Link to="/" className="grid gap-2 font-display text-[2rem] font-extrabold no-underline">
            <span>Pusat IFP</span>
            <span className="flex gap-2">
              {[0, 1, 2, 3].map((t) => (
                <TeamShape key={t} team={t} className="size-6" />
              ))}
            </span>
          </Link>
        }
        grade={grade}
        onGrade={(g) => set('grade', g === grade ? '' : g)}
        subjects={subjects}
        subject={subject}
        onSubject={(s) => set('subject', s)}
        onMore={() => setMore(true)}
      />
      <main className="flex min-w-0 flex-1 flex-col gap-5 px-10 py-8">
        <header className="flex items-center gap-6">
          <div className="flex min-w-0 flex-1 items-baseline gap-5">
            <h1 className="font-display text-[2.5rem] leading-none font-extrabold">{chosen || 'Pilih kelas, lalu pilih media'}</h1>
            <p role="status" className="text-[1.5rem] text-muted-foreground">
              {error ? '' : data ? `${data.total} media` : 'Memuat katalog'}
            </p>
          </div>
          <SearchField value={q} onChange={setQ} />
          <Button asChild>
            <Link to="/soal-sendiri">Soal sendiri</Link>
          </Button>
          <SideSheet
            title="Menu"
            trigger={
              <Button aria-label="Menu">
                <Icon name="menu" size="2rem" />
                Menu
              </Button>
            }
          >
            <nav className="grid gap-4">
              <Link className="font-display text-[1.75rem] font-bold" to="/soal-sendiri">
                Soal sendiri
              </Link>
              <Link className="font-display text-[1.75rem] font-bold" to="/kurikulum">
                Kurikulum
              </Link>
              <Link className="font-display text-[1.75rem] font-bold" to="/sumber">
                Sumber
              </Link>
              <button type="button" className="text-left font-display text-[1.75rem] font-bold" onClick={toggle}>
                {still ? 'Jalankan animasi' : 'Jeda animasi'}
              </button>
              <button
                type="button"
                className="text-left font-display text-[1.75rem] font-bold"
                onClick={() => {
                  if (document.fullscreenElement) void document.exitFullscreen()
                  else void document.documentElement.requestFullscreen?.()
                }}
              >
                Layar penuh
              </button>
              <p>Lisensi MIT. Tidak ada data murid yang disimpan.</p>
              <a href="https://github.com/arumiworks/referensiweb">Kode sumber</a>
            </nav>
          </SideSheet>
        </header>
        {mode && MODES[mode as keyof typeof MODES] && (
          <p className="flex items-center gap-4 text-[1.5rem]">
            Hanya {MODES[mode as keyof typeof MODES].name}
            <Button onClick={() => set('mode', '')}>Tampilkan semua</Button>
          </p>
        )}
        {error ? (
          <MediaEmpty title="Katalog belum bisa dimuat" body={error.message} action={<Button onClick={retry}>Coba lagi</Button>} />
        ) : data && data.total === 0 ? (
          <MediaEmpty title="Belum ada media yang cocok" body="Coba kata yang lebih umum atau hapus salah satu saringan." />
        ) : (
          <MediaGrid
            loading={loading}
            items={(data?.items ?? []).map((i) => ({
              id: i.id,
              to: `/ifp/${i.id}`,
              title: i.title,
              line: `${gradeLabel(i.grades)}, ${i.modes.length} permainan`,
              picture: (
                <div className="size-full bg-[#fff7ea] p-2">
                  <PreviewArt preview={i.preview} id={i.id} />
                </div>
              ),
            }))}
          />
        )}
        {data && <Pager page={data.page} pages={data.pages} label="Halaman katalog" onPage={(n) => set('page', n > 1 ? `${n}` : '')} />}
      </main>
      <SideSheet title="Semua mata pelajaran" open={more} onOpenChange={setMore}>
        <div className="grid gap-3">
          <button
            type="button"
            className="min-h-16 rounded-xl border-[3px] border-input px-5 text-left font-display text-[1.75rem] font-bold"
            onClick={() => {
              set('subject', '')
              setMore(false)
            }}
          >
            Semua mapel
          </button>
          {Object.entries(SUBJECTS).map(([id, s]) => (
            <button
              key={id}
              type="button"
              className="min-h-16 rounded-xl border-[3px] border-input px-5 text-left font-display text-[1.75rem] font-bold"
              onClick={() => {
                set('subject', id)
                setMore(false)
              }}
            >
              {s.name}
            </button>
          ))}
        </div>
      </SideSheet>
    </div>
  )
}
