import { Breadcrumb, BreadcrumbItem, Button, Column, Grid } from '@carbon/react'
import Launch from '@carbon/icons-react/es/Launch'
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
  if (error) return error.status === 404 ? <Notice title="Kelas ini tidak ada" body="Pilih mata pelajaran lain." action={{ label: 'Buka kurikulum', to: '/kurikulum' }} /> : <Notice title="Kurikulum belum bisa dimuat" body={error.message} action={{ label: 'Coba lagi', run: retry }} />
  if (!d) return <Loading />
  return (
    <Grid className="page">
      <Column sm={4} md={8} lg={16}><Breadcrumb noTrailingSlash><BreadcrumbItem><Link to={d.grade > 6 ? '/kurikulum?jenjang=smp' : '/kurikulum'}>Kurikulum</Link></BreadcrumbItem></Breadcrumb></Column>
      <Column sm={4} md={8} lg={12}><h1 className="type-page mt-4">{d.name} kelas {d.grade}</h1></Column>
      <Column sm={4} md={8} lg={16} className="mt-6"><Button kind="tertiary" href={`${PUSAT_MODUL}/peta/${d.id}`} renderIcon={Launch}>Modul ajar di Pusat Modul</Button></Column>
      {[1, 2].map((s) => { const list = d.topics.filter((t) => t.semester === s); return list.length > 0 && (
        <Column key={s} sm={4} md={8} lg={16} as="section" className="mt-12">
          <h2 className="type-section">Semester {s}</h2>
          <ol className="mt-4 border-t border-line">{list.map((t) => (
            <li key={t.code} className="grid gap-x-8 gap-y-4 border-b border-line py-6 lg:grid-cols-[1.4fr_1fr]">
              <div><h3 className="type-group">{t.title}</h3><ul className="type-body mt-3 grid gap-2 text-muted-foreground">{t.goals.map((g) => <li key={g}>{g}</li>)}</ul><p className="type-help mt-3 text-muted-foreground">{t.hours} JP</p></div>
              {t.ifps.length ? <ul className="content-start">{t.ifps.map((x) => <li key={x.id}><Link to={`/ifp/${x.id}`} className="cds--link cds--link--lg flex min-h-11 items-center">{x.title}</Link></li>)}</ul> : <p className="type-body text-muted-foreground">Belum ada media</p>}
            </li>))}</ol>
        </Column>) })}
    </Grid>
  )
}
