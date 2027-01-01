import { Accordion, AccordionItem, Breadcrumb, BreadcrumbItem, Button, Column, Grid, InlineNotification, RadioTile } from '@carbon/react'
import ArrowRight from '@carbon/icons-react/es/ArrowRight'
import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { PUSAT_MODUL } from '../../shared/curriculum.ts'
import { coverOf } from '../../shared/media.ts'
import { MODES } from '../../shared/modes.ts'
import type { Mode } from '../../shared/modes.ts'
import { SUBJECTS, gradeLabel } from '../../shared/subjects.ts'
import { Card } from '../components/ifp-card.tsx'
import { Loading, Notice } from '../components/states.tsx'
import { useApi, useTitle } from '../lib/api.ts'
import type { IfpFull } from '../lib/api.ts'
import { HOW } from '../play/how.ts'

const KINDS = [['jelajah', 'Menjelajah'], ['soal', 'Menjawab soal'], ['istilah', 'Mengenal istilah'], ['kata', 'Bermain kata'], ['susun', 'Memilah dan mengurutkan']] as const
export const teamText = ([a, b]: readonly [number, number]) => (b === 1 ? 'seluruh kelas' : a === b ? `${a} tim` : a === 1 ? `sampai ${b} tim` : `${a} sampai ${b} tim`)

export default function Detail() {
  const { id = '' } = useParams()
  const { data, error, loading, retry } = useApi<IfpFull>(`/ifp/${id}`)
  const ready = data && data.ifp.id === id ? data : null
  useTitle(ready?.ifp.title)
  const panel = useRef<HTMLDivElement>(null)
  const [pick, setPick] = useState<Mode | null>(null)
  if (error) return error.status === 404 ? <Notice title="IFP ini tidak ada" body="Mungkin namanya sudah berubah." action={{ label: 'Buka katalog', to: '/' }} /> : <Notice title="IFP belum bisa dimuat" body={error.message} action={{ label: 'Coba lagi', run: retry }} />
  if (!ready || loading) return <Loading />
  const { ifp, modes, topics, outcomes, related } = ready
  const mode = pick && modes.includes(pick) ? pick : modes[0]!, m = MODES[mode], cover = coverOf(ifp)
  const choose = (x: Mode) => { setPick(x); if (matchMedia('(max-width: 65.98rem)').matches) panel.current?.scrollIntoView({ behavior: 'smooth' }) }
  return (
    <>
      <Grid className="page pb-12!">
        <Column sm={4} md={8} lg={16}><Breadcrumb noTrailingSlash><BreadcrumbItem><Link to="/">Katalog</Link></BreadcrumbItem><BreadcrumbItem><Link to={`/?subject=${ifp.subject}`}>{SUBJECTS[ifp.subject].name}</Link></BreadcrumbItem></Breadcrumb></Column>
        <Column sm={4} md={8} lg={10}>
          {cover && <img src={cover.url} alt={cover.alt} className="mt-4 aspect-[4/3] w-full max-w-xl object-cover" />}
          <h1 className="type-page mt-4">{ifp.title}</h1>
          <p className="type-lead mt-4 text-muted-foreground">{ifp.summary}</p>
          <p className="type-body mt-4 text-muted-foreground">{gradeLabel(ifp.grades)}</p>
          {ifp.status === 'draft' && <InlineNotification className="mt-6 max-w-none!" kind="info" lowContrast hideCloseButton title="Belum diperiksa guru." subtitle="Baca isinya dulu sebelum dipakai di kelas." />}
          {ifp.note && <p className="type-body mt-4 text-muted-foreground">{ifp.note}</p>}
        </Column>
        <Column sm={4} md={8} lg={{ span: 5, offset: 11 }} className="lg:row-span-2 max-lg:mt-8">
          <div ref={panel} className="scroll-mt-16 bg-muted p-4 lg:sticky lg:top-16 lg:mt-4">
            <h2 className="type-group">{m.name}</h2>
            <p className="type-body mt-2 text-muted-foreground">{m.about}</p>
            <ol className="type-body mt-4 grid list-decimal gap-2 ps-5">{HOW[mode].map((s) => <li key={s} className="ps-1">{s}</li>)}</ol>
            <p className="type-help mt-4 text-muted-foreground">Untuk {teamText(m.teams)}, sekitar {m.minutes} menit</p>
            <Button as={Link} to={`/main/${ifp.id}/${mode}`} renderIcon={ArrowRight} className="mt-6 w-full! max-w-none!">Mainkan</Button>
          </div>
        </Column>
        {modes.length > 1 && <Column sm={4} md={8} lg={10} as="section" className="mt-10" aria-labelledby="cara">
          <h2 id="cara" className="type-section">Cara bermain</h2>
          <div className="mt-6 grid gap-6">{KINDS.map(([k, name]) => { const ms = modes.filter((x) => MODES[x].kind === k); return ms.length > 0 && <fieldset key={k}><legend className="type-item mb-2">{name}</legend><div className="grid grid-cols-2 gap-2 md:grid-cols-3">{ms.map((x) => <RadioTile key={x} className="min-h-12! py-3!" id={`cara-${x}`} name="cara" value={x} checked={x === mode} onChange={() => choose(x)}>{MODES[x].name}</RadioTile>)}</div></fieldset> })}</div>
        </Column>}
      </Grid>

      <Grid className="pb-12"><Column sm={4} md={8} lg={10} as="section" aria-labelledby="kurikulum">
        <h2 id="kurikulum" className="type-section">Kaitan kurikulum</h2>
        {!topics.length && <p className="type-lead mt-4 text-muted-foreground">{ifp.grades.some((g) => g > 9) ? 'Ini materi pengayaan di atas SMP/MTs.' : 'Media ini tidak terikat satu topik. Pakai sebagai pembuka, jeda, atau latihan umum.'}</p>}
        <Accordion size="lg" className="mt-6">{topics.map((t, i) => { const cp = outcomes.filter((o) => t.outcomes.includes(o.code)); return (
          <AccordionItem key={t.code} open={i === 0} className="[&_.cds--accordion\\_\\_content]:pe-4!" title={<span className="grid gap-1"><span className="type-item">{t.title}</span><span className="type-help text-muted-foreground">{t.mapName}, semester {t.semester}, {t.hours} JP</span></span>}>
            <h3 className="type-item">Tujuan pembelajaran</h3><ul className="type-body mt-2 grid list-disc gap-1 ps-5">{t.goals.map((g) => <li key={g}>{g}</li>)}</ul>
            <h3 className="type-item mt-6">Capaian pembelajaran</h3>{cp.length ? <ul className="type-body mt-2 grid gap-3">{cp.map((o) => <li key={o.code}><b className="block font-semibold">{o.element}, fase {o.phase}</b>{o.text}</li>)}</ul> : <p className="type-body mt-2 text-muted-foreground">Belum dicocokkan dengan teks capaian resmi.</p>}
            <p className="mt-6 flex flex-wrap gap-x-8"><Link className="cds--link py-2" to={`/kurikulum/${t.mapId}`}>Topik {t.mapName} lainnya</Link><a className="cds--link py-2" href={`${PUSAT_MODUL}/peta/${t.mapId}`}>Modul ajar {t.mapName}</a></p>
          </AccordionItem>) })}</Accordion>
      </Column></Grid>

      <Grid className="pb-12"><Column sm={4} md={8} lg={16} as="section" aria-labelledby="kelas">
        <h2 id="kelas" className="type-section">Memakai di kelas</h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3">{[['Sebelum', 'Sebutkan tujuannya, lalu tanyakan apa yang sudah murid ketahui.'], ['Selama', m.teams[1] > 1 ? 'Satu murid menyentuh papan. Teman setimnya berdiskusi.' : 'Satu murid menyentuh papan. Yang lain mencatat jawaban dan alasannya.'], ['Sesudah', 'Bahas jawaban yang keliru. Minta murid menulis satu contoh baru di buku.']].map(([t, b]) => <li key={t}><h3 className="type-item">{t}</h3><p className="type-body mt-2 text-muted-foreground">{b}</p></li>)}</ol>
      </Column></Grid>
      {related.length > 0 && <Grid className="pb-20"><Column sm={4} md={8} lg={16} as="section"><h2 className="type-section">Media serupa</h2><ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{related.map((i) => <li key={i.id}><Card i={i} /></li>)}</ul></Column></Grid>}
    </>
  )
}
