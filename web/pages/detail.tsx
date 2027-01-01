import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { PUSAT_MODUL } from '../../shared/curriculum.ts'
import { coverOf } from '../../shared/media.ts'
import type { Mode } from '../../shared/modes.ts'
import { MODES } from '../../shared/modes.ts'
import { previewOf } from '../../shared/preview.ts'
import { gradeLabel, SUBJECTS } from '../../shared/subjects.ts'
import { GameTiles } from '../components/blocks/game-tiles.tsx'
import { NoticeLine, PageMessage } from '../components/blocks/page-message.tsx'
import { SideSheet } from '../components/blocks/side-sheet.tsx'
import { GamePicture } from '../components/game-picture.tsx'
import { Icon } from '../components/icon.tsx'
import { PreviewArt } from '../components/ifp-card.tsx'
import { Button } from '../components/ui/button.tsx'
import type { IfpFull } from '../lib/api.ts'
import { useApi, useTitle } from '../lib/api.ts'
import { HOW } from '../play/how.ts'

export const teamText = ([a, b]: readonly [number, number]) =>
  b === 1 ? 'seluruh kelas' : a === b ? `${a} tim` : a === 1 ? `sampai ${b} tim` : `${a} sampai ${b} tim`
const PAGE = 12

export default function Detail() {
  const { id = '' } = useParams()
  const { data, error, loading, retry } = useApi<IfpFull>(`/ifp/${id}`)
  const ready = data && data.ifp.id === id ? data : null
  useTitle(ready?.ifp.title)
  const [pick, setPick] = useState<Mode | null>(null)
  const [page, setPage] = useState(1)
  if (error)
    return error.status === 404 ? (
      <PageMessage
        title="IFP ini tidak ada"
        body="Mungkin namanya sudah berubah. Buka katalog untuk memilih media lain."
        action={
          <Button asChild>
            <Link to="/">Katalog</Link>
          </Button>
        }
      />
    ) : (
      <PageMessage title="IFP belum bisa dimuat" body={error.message} action={<Button onClick={retry}>Coba lagi</Button>} />
    )
  if (!ready || loading) return <p className="grid h-dvh place-items-center bg-background text-[1.75rem] text-muted-foreground">Memuat media</p>
  const { ifp, modes, topics, outcomes, related } = ready
  const pages = Math.max(1, Math.ceil(modes.length / PAGE))
  const shown = modes.slice((page - 1) * PAGE, page * PAGE)
  const mode = pick && modes.includes(pick) ? pick : modes[0]!,
    m = MODES[mode]
  const cover = coverOf(ifp),
    preview = previewOf(ifp)
  const goal = topics[0]?.goals[0] ?? ifp.summary
  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <aside className="flex w-[38.75rem] shrink-0 flex-col border-r-[3px] border-border px-10 py-8">
        <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#fff7ea] p-2.5">
          {cover ? <img src={cover.url} alt={cover.alt} className="size-full rounded-lg object-contain" /> : <PreviewArt preview={preview} id={ifp.id} large />}
        </div>
        <h1 className="mt-6 font-display text-[2.75rem] leading-none font-extrabold">{ifp.title}</h1>
        <p className="mt-3 text-[1.5rem] text-muted-foreground">
          {SUBJECTS[ifp.subject].name}, {gradeLabel(ifp.grades)}
        </p>
        {ifp.status === 'draft' && <p className="mt-2 text-[1.25rem] font-semibold text-muted-foreground">Belum diperiksa guru.</p>}
        <p className="mt-5 text-[1.5rem] font-semibold">Tujuan belajar</p>
        <p className="mt-1 line-clamp-3 text-[1.5rem] leading-snug">{goal}</p>
        <div className="mt-6 flex gap-4">
          <SideSheet title="Panduan guru" about={m.name} trigger={<Button>Panduan guru</Button>}>
            {ifp.status === 'draft' && (
              <div className="mb-6">
                <NoticeLine>Belum diperiksa guru. Baca isinya dulu sebelum dipakai di kelas.</NoticeLine>
              </div>
            )}
            <ol className="grid gap-4">
              {HOW[mode].map((s, i) => (
                <li key={s}>
                  <b className="font-display text-[2rem]">{i + 1}</b> {s}
                </li>
              ))}
            </ol>
            <h2 className="mt-8 font-display text-[2rem] font-bold">Sebelum</h2>
            <p>Sebutkan tujuannya, lalu tanyakan apa yang sudah murid ketahui.</p>
            <h2 className="mt-6 font-display text-[2rem] font-bold">Selama</h2>
            <p>
              {m.teams[1] > 1
                ? 'Satu murid menyentuh papan. Teman setimnya berdiskusi.'
                : 'Satu murid menyentuh papan. Yang lain mencatat jawaban dan alasannya.'}
            </p>
            <h2 className="mt-6 font-display text-[2rem] font-bold">Sesudah</h2>
            <p>Bahas jawaban yang keliru. Minta murid menulis satu contoh baru di buku.</p>
            {ifp.note && <p className="mt-6">{ifp.note}</p>}
          </SideSheet>
          <SideSheet title="Kurikulum" trigger={<Button>Kurikulum</Button>}>
            {!topics.length && (
              <p>
                {ifp.grades.some((g) => g > 9)
                  ? 'Ini materi pengayaan di atas SMP/MTs.'
                  : 'Media ini tidak terikat satu topik. Pakai sebagai pembuka, jeda, atau latihan umum.'}
              </p>
            )}
            {topics.map((t) => {
              const cp = outcomes.filter((o) => t.outcomes.includes(o.code))
              return (
                <section key={t.code} className="mb-8">
                  <h2 className="font-display text-[2rem] font-bold">{t.title}</h2>
                  <p className="text-muted-foreground">
                    {t.mapName}, semester {t.semester}, {t.hours} JP
                  </p>
                  <h3 className="mt-4 font-bold">Tujuan pembelajaran</h3>
                  <ul className="mt-2 grid list-disc gap-2 ps-7">
                    {t.goals.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                  <h3 className="mt-4 font-bold">Capaian pembelajaran</h3>
                  {cp.length ? (
                    <ul className="mt-2 grid gap-3">
                      {cp.map((o) => (
                        <li key={o.code}>
                          <b className="block">
                            {o.element}, fase {o.phase}
                          </b>
                          {o.text}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Belum dicocokkan dengan teks capaian resmi.</p>
                  )}
                  <p className="mt-4 flex flex-wrap gap-6">
                    <Link to={`/kurikulum/${t.mapId}`}>Topik {t.mapName} lainnya</Link>
                    <a href={`${PUSAT_MODUL}/peta/${t.mapId}`}>Modul ajar {t.mapName}</a>
                  </p>
                </section>
              )
            })}
            {related.length > 0 && (
              <section>
                <h2 className="font-display text-[2rem] font-bold">Media serupa</h2>
                <ul className="mt-4 grid gap-3">
                  {related.map((i) => (
                    <li key={i.id}>
                      <Link
                        className="flex min-h-16 items-center rounded-xl border-[3px] border-input px-5 font-display text-[1.5rem] font-bold no-underline"
                        to={`/ifp/${i.id}`}
                      >
                        {i.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </SideSheet>
        </div>
        <div className="mt-auto pt-8">
          <Button asChild>
            <Link to="/">
              <Icon name="return" size="2rem" />
              Katalog
            </Link>
          </Button>
        </div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col px-10 py-8">
        <header className="mb-5 flex items-baseline justify-between gap-6">
          <h2 className="font-display text-[2.5rem] leading-none font-extrabold">Mau main apa?</h2>
          {pages > 1 && (
            <p className="text-[1.5rem] text-muted-foreground">
              {page} dari {pages}
            </p>
          )}
        </header>
        <GameTiles
          label="Cara bermain"
          value={mode}
          onChange={(x) => setPick(x as Mode)}
          items={shown.map((x) => ({ id: x, name: MODES[x].name, picture: <GamePicture mode={x} ifp={ifp} className="size-full" /> }))}
        />
        <footer className="mt-6 flex items-center gap-6">
          {pages > 1 && page > 1 && (
            <Button onClick={() => setPage((n) => n - 1)}>
              <Icon name="back" size="2.5rem" />
              Sebelumnya
            </Button>
          )}
          {pages > 1 && (
            <Button disabled={page >= pages} onClick={() => setPage((n) => Math.min(pages, n + 1))}>
              <Icon name="next" size="2.5rem" />
              Berikutnya
            </Button>
          )}
          <p className="min-w-0 flex-1 truncate text-[1.5rem] text-muted-foreground">
            {m.name}, {teamText(m.teams)}, {m.minutes} menit
          </p>
          <Button variant="main" size="large" asChild>
            <Link to={`/main/${ifp.id}/${mode}`}>
              <Icon name="play" size="2.5rem" />
              Mainkan
            </Link>
          </Button>
        </footer>
      </main>
    </div>
  )
}
