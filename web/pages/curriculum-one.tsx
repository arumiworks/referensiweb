import { Link, useParams } from 'react-router'
import { PUSAT_MODUL } from '../../shared/curriculum.ts'
import { Loading, Notice } from '../components/states.tsx'
import { useApi, useTitle } from '../lib/api.ts'
import type { CurriculumPage } from '../lib/api.ts'

export default function CurriculumOne() {
  const { id = '' } = useParams()
  const { data, error, retry } = useApi<CurriculumPage>(`/curriculum/${id}`)
  const d = data?.id === id ? data : null
  useTitle(d ? `${d.name} kelas ${d.grade}` : undefined)
  if (error) return error.status === 404 ? <Notice title="Kelas ini tidak ada." body="Pilih mata pelajaran lain." action={{ label: 'Buka kurikulum', to: '/kurikulum' }} /> : <Notice title="Kurikulum belum bisa dimuat." body={error.message} action={{ label: 'Coba lagi', run: retry }} />
  if (!d) return <Loading />
  const linked = d.topics.filter((t) => t.ifps.length).length
  return (
    <div className="wrap py-14">
      <p><Link to="/kurikulum" className="text-secondary underline underline-offset-4">Semua mata pelajaran</Link></p>
      <h1 className="mt-3 text-[clamp(2.1rem,4vw,3.25rem)] leading-[1.08] tracking-[-0.04em]">{d.name} kelas {d.grade}. <span className="text-secondary">{linked} dari {d.topics.length} topik punya media.</span></h1>
      <p className="mt-5"><a className="font-medium underline underline-offset-4" href={`${PUSAT_MODUL}/peta/${d.id}`}>Lihat modul ajarnya di Pusat Modul</a></p>
      {[1, 2].map((s) => { const list = d.topics.filter((t) => t.semester === s); return list.length > 0 && <section key={s} className="mt-12"><h2 className="text-[clamp(1.5rem,2.4vw,1.9rem)]">Semester {s}</h2><ol className="mt-4 border-t border-line">{list.map((t, i) => <li key={t.code} className="grid gap-4 border-b border-line py-6 lg:grid-cols-[3rem_1.3fr_1fr]"><span className="tnum text-2xl text-tertiary">{i + 1}</span><div><h3 className="text-xl">{t.title}</h3><p className="mt-1 text-sm text-tertiary">{t.hours} JP</p><ul className="mt-3 grid gap-1 text-[15px] text-secondary">{t.goals.map((g) => <li key={g}>{g}</li>)}</ul></div><div className="flex flex-wrap content-start gap-2">{t.ifps.length ? t.ifps.map((x) => <Link key={x.id} to={`/ifp/${x.id}`} className="inline-flex min-h-11 items-center rounded-sm border border-line-strong px-4 font-medium hover:bg-muted">{x.title}</Link>) : <p className="text-tertiary">Belum ada media untuk topik ini.</p>}</div></li>)}</ol></section> })}
    </div>
  )
}
