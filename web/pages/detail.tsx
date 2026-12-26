import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { PUSAT_MODUL } from '../../shared/curriculum.ts'
import { MODES } from '../../shared/modes.ts'
import type { Mode } from '../../shared/modes.ts'
import { SUBJECTS, gradeLabel } from '../../shared/subjects.ts'
import { Card } from '../components/ifp-card.tsx'
import { Loading, Notice } from '../components/states.tsx'
import { Badge } from '../components/ui/badge.tsx'
import { Button } from '../components/ui/button.tsx'
import { useApi, useTitle } from '../lib/api.ts'
import type { IfpFull } from '../lib/api.ts'
import { cn } from '../lib/cn.ts'
import { HOW } from '../play/how.ts'

const KINDS = [['jelajah', 'Menjelajah'], ['soal', 'Menjawab soal'], ['istilah', 'Mengenal istilah'], ['kata', 'Bermain kata'], ['susun', 'Memilah dan mengurutkan']] as const
export const teamText = ([a, b]: readonly [number, number]) => (b === 1 ? 'seluruh kelas' : a === b ? `${a} tim` : a === 1 ? `sampai ${b} tim` : `${a} sampai ${b} tim`)

export default function Detail() {
  const { id = '' } = useParams()
  const { data, error, loading, retry } = useApi<IfpFull>(`/ifp/${id}`)
  const ready = data && data.ifp.id === id ? data : null
  useTitle(ready?.ifp.title)
  const [pick, setPick] = useState<Mode | null>(null)
  if (error) return error.status === 404 ? <Notice title="IFP ini tidak ada." body="Mungkin namanya sudah berubah." action={{ label: 'Buka katalog', to: '/' }} /> : <Notice title="IFP belum bisa dimuat." body={error.message} action={{ label: 'Coba lagi', run: retry }} />
  if (!ready || loading) return <Loading />
  const { ifp, modes, topics, outcomes, related } = ready
  const mode = pick && modes.includes(pick) ? pick : modes[0]!, m = MODES[mode]
  return (
    <>
      <section className="border-b border-line bg-muted"><div className="wrap grid gap-10 py-12 lg:grid-cols-[1.2fr_1fr] lg:py-16">
        <div>
          <p className="text-secondary"><Link to={`/?subject=${ifp.subject}`} className="underline underline-offset-4">{SUBJECTS[ifp.subject].name}</Link>, {gradeLabel(ifp.grades)}</p>
          <h1 className="mt-3 text-[clamp(2.1rem,4vw,3.25rem)] leading-[1.08] tracking-[-0.04em]">{ifp.title}. <span className="text-secondary">{ifp.summary}</span></h1>
          {ifp.status === 'draft' && <p className="mt-6 max-w-[56ch]"><Badge solid className="mr-2">Draf</Badge>Isi media ini belum diperiksa guru. Baca dulu sebelum dipakai di kelas.</p>}
          {ifp.note && <p className="mt-4 max-w-[60ch] text-secondary">{ifp.note}</p>}
        </div>
        <div className="self-start rounded-md border border-line bg-surface p-6 sm:p-7">
          <h2 className="text-[1.375rem]">{m.name}. <span className="text-secondary">{m.about}</span></h2>
          <ol className="mt-5 grid gap-2.5">{HOW[mode].map((s, i) => <li key={s} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-sm bg-primary text-xs font-semibold text-on-primary">{i + 1}</span>{s}</li>)}</ol>
          <p className="mt-4 text-sm text-tertiary">Untuk {teamText(m.teams)}, sekitar {m.minutes} menit.</p>
          <Button asChild className="mt-5 w-full"><Link to={`/main/${ifp.id}/${mode}`}>Mainkan</Link></Button>
        </div>
      </div></section>

      <section className="wrap py-14" aria-labelledby="cara">
        <h2 id="cara" className="text-[clamp(1.625rem,2.8vw,2.125rem)]">{modes.length === 1 ? 'Satu cara bermain.' : `${modes.length} cara bermain.`} <span className="text-secondary">{modes.length > 1 && 'Isinya sama, kegiatannya berbeda.'}</span></h2>
        <div className="mt-8 grid gap-7">{KINDS.map(([k, name]) => { const ms = modes.filter((x) => MODES[x].kind === k); return ms.length > 0 && <div key={k}><h3 className="mb-3 text-base font-medium tracking-normal">{name}</h3><div className="flex flex-wrap gap-2.5">{ms.map((x) => <button key={x} type="button" aria-pressed={x === mode} onClick={() => { setPick(x); scrollTo({ top: 0, behavior: 'smooth' }) }} className={cn('min-h-12 rounded-sm border px-4 text-left font-medium transition-colors duration-150', x === mode ? 'border-primary bg-primary text-on-primary' : 'border-line-strong hover:bg-muted')}>{MODES[x].name}</button>)}</div></div> })}</div>
      </section>

      <section className="border-y border-line bg-muted py-14" aria-labelledby="kurikulum"><div className="wrap">
        <h2 id="kurikulum" className="text-[clamp(1.625rem,2.8vw,2.125rem)]">Kaitan kurikulum. <span className="text-secondary">{topics.length ? `Mendukung ${topics.length} topik.` : 'Belum dikaitkan dengan topik tertentu.'}</span></h2>
        {!topics.length && <p className="mt-5 max-w-[60ch] text-secondary">{ifp.grades.some((g) => g > 9) ? 'Ini materi pengayaan di atas SMP/MTs.' : 'Pakai sebagai pembuka, jeda, atau latihan umum. Sebutkan tujuannya sendiri kepada murid sebelum bermain.'}</p>}
        <div className="mt-8 grid gap-5">{topics.map((t) => { const cp = outcomes.filter((o) => t.outcomes.includes(o.code)); return (
          <article key={t.code} className="rounded-md border border-line bg-surface p-6 sm:p-7">
            <p className="text-sm text-tertiary">{t.mapName}, semester {t.semester}, {t.hours} JP</p><h3 className="mt-1 text-[1.375rem]">{t.title}</h3>
            <div className="mt-5 grid gap-6 lg:grid-cols-2"><div><h4 className="font-medium">Tujuan pembelajaran</h4><ul className="mt-2 grid gap-1.5 text-secondary">{t.goals.map((g) => <li key={g}>{g}</li>)}</ul></div><div><h4 className="font-medium">Capaian pembelajaran</h4>{cp.length ? <ul className="mt-2 grid gap-3 text-secondary">{cp.map((o) => <li key={o.code}><span className="font-medium text-primary">{o.element}, fase {o.phase}. </span>{o.text}</li>)}</ul> : <p className="mt-2 text-secondary">Belum dicocokkan dengan teks capaian resmi.</p>}</div></div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1 font-medium"><Link className="py-2 underline underline-offset-4" to={`/kurikulum/${t.mapId}`}>Urutan topik {t.mapName}</Link><a className="py-2 underline underline-offset-4" href={`${PUSAT_MODUL}/peta/${t.mapId}`}>Modul ajar di Pusat Modul</a></div>
          </article>) })}</div>
      </div></section>

      <section className="wrap py-14" aria-labelledby="kelas">
        <h2 id="kelas" className="text-[clamp(1.625rem,2.8vw,2.125rem)]">Dipakai di kelas. <span className="text-secondary">Tiga langkah untuk satu putaran.</span></h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">{[['Sebelum', 'Sebutkan tujuannya, lalu tanyakan apa yang sudah murid ketahui.'], ['Selama', `Bagi peran: ${m.teams[1] > 1 ? 'satu murid menyentuh papan, teman setimnya berdiskusi.' : 'satu murid menyentuh papan, yang lain mencatat jawaban dan alasannya.'}`], ['Sesudah', 'Bahas jawaban yang keliru. Minta murid menulis satu contoh baru di buku.']].map(([t, b]) => <li key={t} className="rounded-md border border-line p-6"><h3 className="text-xl">{t}</h3><p className="mt-2 text-secondary">{b}</p></li>)}</ol>
      </section>
      {related.length > 0 && <section className="border-t border-line py-14"><div className="wrap"><h2 className="text-[clamp(1.625rem,2.8vw,2.125rem)]">Media lain yang berdekatan</h2><ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((i) => <li key={i.id}><Card i={i} /></li>)}</ul></div></section>}
    </>
  )
}
