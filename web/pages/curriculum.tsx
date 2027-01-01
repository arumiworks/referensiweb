import { Column, ContentSwitcher, Grid, Switch } from '@carbon/react'
import { Link, useSearchParams } from 'react-router'
import { Loading, Notice } from '../components/states.tsx'
import { useApi, useTitle } from '../lib/api.ts'
import type { CurriculumRow } from '../lib/api.ts'

export default function Curriculum() {
  useTitle('Kurikulum')
  const { data, error, retry } = useApi<{ items: CurriculumRow[] }>('/curriculum')
  const [params, setParams] = useSearchParams(), smp = params.get('jenjang') === 'smp'
  if (error) return <Notice title="Kurikulum belum bisa dimuat" body={error.message} action={{ label: 'Coba lagi', run: retry }} />
  if (!data) return <Loading />
  const rows = data.items.filter((r) => (r.grade > 6) === smp), grades = smp ? [7, 8, 9] : [1, 2, 3, 4, 5, 6]
  const subjects = [...new Map(rows.map((r) => [r.code, r.name])).entries()].map(([code, name]) => ({ code, name, cells: grades.map((g) => rows.find((r) => r.code === code && r.grade === g)), linked: rows.filter((r) => r.code === code).reduce((s, r) => s + r.linked, 0) })).sort((a, b) => b.linked - a.linked || a.name.localeCompare(b.name, 'id'))
  const cols = { gridTemplateColumns: `repeat(${grades.length}, minmax(0, 1fr))` }
  return (
    <Grid className="page">
      <Column sm={4} md={8} lg={10}><h1 className="type-page mt-4">Kurikulum</h1><p className="type-lead mt-4 text-muted-foreground">Pilih mata pelajaran dan kelas. Angkanya menunjukkan topik yang sudah punya media dari seluruh topik.</p></Column>
      <Column sm={4} md={4} lg={{ span: 5, offset: 11 }} className="mt-8 self-end"><ContentSwitcher size="lg" aria-label="Jenjang" selectedIndex={smp ? 1 : 0} onChange={({ name }) => setParams(name === 'smp' ? { jenjang: 'smp' } : {}, { replace: true, preventScrollReset: true })}><Switch name="sd" text="SD/MI" /><Switch name="smp" text="SMP/MTs" /></ContentSwitcher></Column>
      <Column sm={4} md={8} lg={16} className="mt-8">
        <div className="grid-cols-[minmax(0,1fr)_2fr] gap-4 bg-line py-3 max-lg:hidden lg:grid" aria-hidden="true"><span className="type-item px-4">Mata pelajaran</span><div className="grid" style={cols}>{grades.map((g) => <span key={g} className="type-item px-4">Kelas {g}</span>)}</div></div>
        <ul>{subjects.map((s) => (
          <li key={s.code} className="items-center gap-4 border-b border-line max-lg:py-4 lg:grid lg:grid-cols-[minmax(0,1fr)_2fr]">
            <h2 className="type-body lg:px-4">{s.name}</h2>
            <div className="grid max-lg:mt-2" style={cols}>{s.cells.map((c, i) => c
              ? <Link key={grades[i]} to={`/kurikulum/${c.id}`} aria-label={`${s.name} kelas ${c.grade}, ${c.linked} dari ${c.topics} topik punya media`} className="tnum flex min-h-12 flex-col justify-center text-action hover:bg-muted lg:px-4"><span className="type-help text-muted-foreground lg:hidden">Kelas {c.grade}</span><span className="type-body underline-offset-2 hover:underline">{c.linked}/{c.topics}</span></Link>
              : <span key={grades[i]} aria-hidden="true" />)}</div>
          </li>))}</ul>
      </Column>
    </Grid>
  )
}
