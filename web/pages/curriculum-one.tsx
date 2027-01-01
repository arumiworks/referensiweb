import { Link, useParams } from 'react-router'
import { PUSAT_MODUL } from '../../shared/curriculum.ts'
import { PageMessage } from '../components/blocks/page-message.tsx'
import { TopicList } from '../components/blocks/topic-list.tsx'
import { Icon } from '../components/icon.tsx'
import { Button } from '../components/ui/button.tsx'
import type { CurriculumPage } from '../lib/api.ts'
import { useApi, useTitle } from '../lib/api.ts'

export default function CurriculumOne() {
  const { id = '' } = useParams()
  const { data, error, retry } = useApi<CurriculumPage>(`/curriculum/${id}`)
  const d = data?.id === id ? data : null
  useTitle(d ? `${d.name} kelas ${d.grade}` : undefined)
  if (error)
    return error.status === 404 ? (
      <PageMessage
        title="Kelas ini tidak ada"
        body="Pilih mata pelajaran lain."
        action={
          <Button asChild>
            <Link to="/kurikulum">Kurikulum</Link>
          </Button>
        }
      />
    ) : (
      <PageMessage title="Kurikulum belum bisa dimuat" body={error.message} action={<Button onClick={retry}>Coba lagi</Button>} />
    )
  if (!d) return <p className="grid h-dvh place-items-center bg-background text-[1.75rem] text-muted-foreground">Memuat kurikulum</p>
  return (
    <div className="min-h-dvh bg-background px-12 py-10 text-foreground">
      <p>
        <Link to="/kurikulum" className="inline-flex items-center gap-3 font-display text-[1.5rem] font-bold no-underline">
          <Icon name="return" size="2rem" />
          Kurikulum
        </Link>
      </p>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <h1 className="font-display text-[2.75rem] leading-none font-extrabold">
          {d.name} kelas {d.grade}
        </h1>
        <Button asChild>
          <a href={`${PUSAT_MODUL}/peta/${d.id}`}>
            <Icon name="outside" size="2rem" />
            Modul ajar di Pusat Modul
          </a>
        </Button>
      </div>
      {[1, 2].map((s) => {
        const list = d.topics.filter((t) => t.semester === s)
        return (
          list.length > 0 && (
            <section key={s} className="mt-10">
              <h2 className="mb-5 font-display text-[2.25rem] font-bold">Semester {s}</h2>
              <TopicList
                first={list[0]?.code}
                rows={list.map((t) => ({
                  id: t.code,
                  title: t.title,
                  line: `${t.hours} JP`,
                  content: (
                    <div className="grid gap-5 text-[1.5rem] leading-snug">
                      <ul className="grid gap-2">
                        {t.goals.map((g) => (
                          <li key={g}>{g}</li>
                        ))}
                      </ul>
                      {t.ifps.length ? (
                        <div className="flex flex-wrap gap-3">
                          {t.ifps.map((x) => (
                            <Link
                              key={x.id}
                              to={`/ifp/${x.id}`}
                              className="inline-flex min-h-16 items-center rounded-xl border-[3px] border-input bg-card px-5 font-display text-[1.5rem] font-bold no-underline"
                            >
                              {x.title}
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">Belum ada media</p>
                      )}
                    </div>
                  ),
                }))}
              />
            </section>
          )
        )
      })}
    </div>
  )
}
