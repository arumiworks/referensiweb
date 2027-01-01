import { Accordion, AccordionItem, Column, Grid, Search } from '@carbon/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { MODES } from '../../shared/modes.ts'
import type { Source } from '../../shared/ifp.ts'
import type { Mode } from '../../shared/modes.ts'
import { Loading, Notice } from '../components/states.tsx'
import { useApi, useTitle } from '../lib/api.ts'

export default function Sources() {
  useTitle('Sumber')
  const { data, error, retry } = useApi<{ items: { site: string; url: string; checked: string; note?: string; items: Source[] }[] }>('/sources')
  const [q, setQ] = useState('')
  if (error) return <Notice title="Daftar sumber belum bisa dimuat" body={error.message} action={{ label: 'Coba lagi', run: retry }} />
  if (!data) return <Loading />
  const all = data.items.flatMap((s) => s.items), n = (k: Source['fit']) => all.filter((x) => x.fit === k).length, find = q.trim().toLowerCase()
  const shown = data.items.map((s) => ({ ...s, items: s.items.filter((x) => !find || x.title.toLowerCase().includes(find)) })).filter((s) => s.items.length)
  return (
    <Grid className="page">
      <Column sm={4} md={8} lg={10}>
        <h1 className="type-page mt-4">Sumber</h1>
        <p className="type-lead mt-4 text-muted-foreground">Kami mendata {all.length} judul dari {data.items.length} situs. Untuk {n('same')} judul, topik dan cara bermainnya serupa. Untuk {n('topic')} judul, topiknya sama tetapi cara bermainnya berbeda. Ada {n('none')} judul yang tidak kami ambil.</p>
        <p className="type-lead mt-4 text-muted-foreground">Kami mencocokkan dari judul dan keterangan di katalog tiap situs, tanpa membuka permainannya. Isi, kode, dan gambar di sini buatan sendiri.</p>
      </Column>
      <Column sm={4} md={6} lg={8} className="mt-8"><Search size="lg" labelText="Cari judul" placeholder="Cari judul" closeButtonLabelText="Kosongkan pencarian" value={q} onChange={(e) => setQ(e.target.value)} /></Column>
      <Column sm={4} md={8} lg={16} className="mt-6">
        {shown.length === 0 && <p className="type-lead text-muted-foreground">Judul itu tidak ada. Coba kata lain.</p>}
        <Accordion size="lg" key={find ? 'cari' : 'semua'}>{shown.map((s) => (
          <AccordionItem key={s.site} open={!!find} title={<span className="flex justify-between gap-4 pe-4"><span>{s.site}</span><span className="tnum text-muted-foreground">{s.items.length} judul</span></span>} className="[&_.cds--accordion\_\_content]:pe-4!">
            <p className="type-body mb-4 text-muted-foreground"><a href={s.url} className="cds--link">Buka situs {s.site}</a>, dilihat {new Date(s.checked).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <ul>{s.items.map((x, i) => <li key={i} className="type-body grid gap-x-8 border-t border-line py-3 sm:grid-cols-2"><span>{x.title}</span><span className="text-muted-foreground">{x.ifp ? <><Link className="cds--link" to={x.mode ? `/main/${x.ifp}/${x.mode}` : `/ifp/${x.ifp}`}>{x.mode ? MODES[x.mode as Mode].name : 'Buka media'}</Link>{x.fit === 'topic' ? ', cara bermain berbeda' : ''}</> : x.why}</span></li>)}</ul>
          </AccordionItem>))}</Accordion>
      </Column>
    </Grid>
  )
}
