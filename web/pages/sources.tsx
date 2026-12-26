import { useState } from 'react'
import { Link } from 'react-router'
import { MODES } from '../../shared/modes.ts'
import type { Source } from '../../shared/ifp.ts'
import type { Mode } from '../../shared/modes.ts'
import { Loading, Notice } from '../components/states.tsx'
import { Input } from '../components/ui/field.tsx'
import { useApi, useTitle } from '../lib/api.ts'

const FIT = { same: 'Topik sama, cara bermain serupa', topic: 'Topik sama, cara bermain berbeda', none: 'Tidak diambil' } as const
export default function Sources() {
  useTitle('Sumber')
  const { data, error, retry } = useApi<{ items: { site: string; url: string; checked: string; note?: string; items: Source[] }[] }>('/sources')
  const [q, setQ] = useState('')
  if (error) return <Notice title="Daftar sumber belum bisa dimuat." body={error.message} action={{ label: 'Coba lagi', run: retry }} />
  if (!data) return <Loading />
  const all = data.items.flatMap((s) => s.items), n = (k: Source['fit']) => all.filter((x) => x.fit === k).length, find = q.trim().toLowerCase()
  return (
    <div className="wrap py-14">
      <h1 className="max-w-[26ch] text-[clamp(2.1rem,4vw,3.25rem)] leading-[1.08] tracking-[-0.04em]">{all.length} judul dari {data.items.length} situs. <span className="text-secondary">Yang cocok dibuat ulang dengan isi, kode, dan gambar sendiri.</span></h1>
      <p className="mt-5 max-w-[62ch] text-secondary">Kecocokan dinilai dari judul dan keterangan di katalog tiap situs. Permainan aslinya tidak dibuka satu per satu, dan tidak ada soal atau gambar yang disalin.</p>
      <dl className="mt-9 grid gap-4 sm:grid-cols-3">{(Object.keys(FIT) as Source['fit'][]).map((k) => <div key={k} className="rounded-md border border-line p-5"><dt className="text-secondary">{FIT[k]}</dt><dd className="tnum text-5xl tracking-[-0.05em]">{n(k)}</dd></div>)}</dl>
      <label className="mt-10 block max-w-md"><span className="mb-1.5 block text-sm font-medium">Cari judul</span><Input type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <div className="mt-6 grid gap-3">{data.items.map((s) => { const items = s.items.filter((x) => !find || x.title.toLowerCase().includes(find)); return items.length > 0 && <details key={s.site} open={!!find} className="rounded-md border border-line"><summary className="flex min-h-14 items-center gap-3 px-5 font-medium">{s.site}<span className="tnum ml-auto text-secondary">{items.length} judul</span></summary><div className="border-t border-line px-5 pb-5"><p className="py-4 text-[15px] text-secondary"><a href={s.url} className="underline underline-offset-4">Buka situsnya</a>. Dilihat {new Date(s.checked).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}.</p><ul className="divide-y divide-line">{items.map((x, i) => <li key={i} className="grid gap-x-6 py-2.5 sm:grid-cols-[1.2fr_1fr]"><span>{x.title}</span><span className="text-secondary">{x.ifp ? <Link className="text-primary underline underline-offset-4" to={x.mode ? `/main/${x.ifp}/${x.mode}` : `/ifp/${x.ifp}`}>{x.mode ? MODES[x.mode as Mode].name : 'Buka media'}{x.fit === 'topic' ? ', cara berbeda' : ''}</Link> : x.why}</span></li>)}</ul></div></details> })}</div>
    </div>
  )
}
