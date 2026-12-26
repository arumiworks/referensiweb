import { useState } from 'react'
import { Link } from 'react-router'
import { Loading, Notice } from '../components/states.tsx'
import { useApi, useTitle } from '../lib/api.ts'
import type { CurriculumRow } from '../lib/api.ts'
import { cn } from '../lib/cn.ts'

export default function Curriculum() {
  useTitle('Kurikulum')
  const { data, error, retry } = useApi<{ items: CurriculumRow[] }>('/curriculum')
  const [level, setLevel] = useState<'sd' | 'smp'>('sd')
  if (error) return <Notice title="Kurikulum belum bisa dimuat." body={error.message} action={{ label: 'Coba lagi', run: retry }} />
  if (!data) return <Loading />
  const rows = data.items.filter((r) => (level === 'sd' ? r.grade < 7 : r.grade > 6)), grades = level === 'sd' ? [1, 2, 3, 4, 5, 6] : [7, 8, 9]
  const subjects = [...new Map(rows.map((r) => [r.code, r.name])).entries()].map(([code, name]) => ({ code, name, cells: grades.map((g) => rows.find((r) => r.code === code && r.grade === g)), linked: rows.filter((r) => r.code === code).reduce((s, r) => s + r.linked, 0) })).sort((a, b) => b.linked - a.linked || a.name.localeCompare(b.name, 'id'))
  return (
    <div className="wrap py-14">
      <h1 className="max-w-[24ch] text-[clamp(2.1rem,4vw,3.25rem)] leading-[1.08] tracking-[-0.04em]">Cari lewat kurikulum. <span className="text-secondary">Angkanya topik yang sudah punya media.</span></h1>
      <div className="mt-8 flex gap-2" role="group" aria-label="Jenjang">{([['sd', 'SD/MI'], ['smp', 'SMP/MTs']] as const).map(([k, n]) => <button key={k} type="button" aria-pressed={level === k} onClick={() => setLevel(k)} className={cn('h-12 rounded-sm border px-5 font-medium', level === k ? 'border-primary bg-primary text-on-primary' : 'border-line-strong')}>{n}</button>)}</div>
      <ul className="mt-8 border-t border-line">{subjects.map((s) => <li key={s.code} className="grid gap-3 border-b border-line py-5 md:grid-cols-[minmax(0,1fr)_2.2fr] md:items-center"><h2 className="text-lg tracking-[-0.02em]">{s.name}</h2><div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${level === 'sd' ? 6 : 3}, minmax(0, 1fr))` }}>{s.cells.map((c, i) => c ? <Link key={grades[i]} to={`/kurikulum/${c.id}`} aria-label={`${s.name} kelas ${c.grade}, ${c.linked} dari ${c.topics} topik punya media`} className="rounded-sm border border-line-strong p-2 text-center hover:bg-muted"><span className="block text-sm font-medium"><span className="max-sm:hidden">Kelas </span>{c.grade}</span><span className="tnum block text-xs text-secondary">{c.linked}/{c.topics}</span><span className="mt-1.5 block h-1.5 bg-line"><span className="block h-full bg-primary" style={{ width: `${(c.linked / c.topics) * 100}%` }} /></span></Link> : <span key={grades[i]} aria-hidden="true" />)}</div></li>)}</ul>
    </div>
  )
}
