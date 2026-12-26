import { Search01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PUSAT_MODUL } from '../../shared/curriculum.ts'
import { MODES } from '../../shared/modes.ts'
import { SUBJECTS } from '../../shared/subjects.ts'
import { Icon } from '../components/icon.tsx'
import { Card, CardSkeleton } from '../components/ifp-card.tsx'
import { Button } from '../components/ui/button.tsx'
import { Field, Input, Select } from '../components/ui/field.tsx'
import { useApi, useTitle } from '../lib/api.ts'
import type { IfpCard } from '../lib/api.ts'
import { useMotion } from '../lib/motion.tsx'
import { Player } from '../play/engines/figures.tsx'

type List = { total: number; page: number; pages: number; items: IfpCard[] }
type Meta = { ifps: number; topics: number; plays: number }

const DEMO = [['7 × 8 = …', ['54', '56', '63', '48'], 1], ['Tumbuhan membuat makanan lewat …', ['respirasi', 'fotosintesis', 'penyerbukan', 'penguapan'], 1], ['3/4 sama dengan …', ['0,34', '0,25', '0,75', '1,33'], 2], ['Lawan kata "rajin" adalah …', ['cerdas', 'malas', 'tekun', 'pandai'], 1]] as const
/** The tug of war, playing itself, so visitors see the product before they read about it. */
function Demo() {
  const { still } = useMotion()
  const [t, setT] = useState(0)
  useEffect(() => { if (still) return; const k = setInterval(() => setT((x) => x + 1), 1500); return () => clearInterval(k) }, [still])
  const n = Math.floor(t / 2) % DEMO.length, shown = t % 2 === 1 || still, [q, o, a] = DEMO[n]!, pull = [0, -5, 2, -8][n]! + (shown ? -5 : 0)
  return (
    <div className="raster p-2 sm:p-8" aria-hidden="true">
      <div className="overflow-hidden rounded-md border-[10px] border-primary bg-surface shadow-float">
        <div className="relative h-32 overflow-hidden border-b border-line sm:h-44"><div className="absolute inset-x-0 bottom-0 h-[20%] bg-muted" /><span className="absolute bottom-[20%] left-1/2 h-[50%] w-px bg-primary" /><motion.div className="absolute inset-x-0 bottom-[12%] h-[62%]" animate={{ x: `${pull}%` }} transition={{ type: 'spring', stiffness: 70, damping: 13 }}><div className="absolute top-[45%] left-[12%] h-1.5 w-[76%] rounded-full bg-[#b08850]" />{[0, 1, 2].map((i) => <div key={i} className="absolute h-full" style={{ left: `${10 + i * 9}%`, transform: `rotate(${shown ? -16 : -6}deg)`, transition: 'transform .4s' }}><Player team={0} arms="pull" className="h-full" /></div>)}{[0, 1, 2].map((i) => <div key={i} className="absolute h-full" style={{ right: `${10 + i * 9}%`, transform: 'rotate(6deg)' }}><Player team={1} arms="pull" className="h-full -scale-x-100" /></div>)}</motion.div></div>
        <div className="p-4 sm:p-6"><AnimatePresence mode="wait" initial={false}><motion.div key={n} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><p className="flex h-14 items-center justify-center text-center text-lg leading-tight sm:text-2xl">{q}</p><div className="mt-3 grid grid-cols-2 gap-2">{o.map((x, i) => <span key={x} className={`truncate rounded-sm border-2 px-3 py-2.5 text-[15px] font-medium transition-colors ${shown && i === a ? 'border-primary bg-primary text-on-primary' : shown ? 'border-line text-tertiary' : 'border-line-strong'}`}>{x}</span>)}</div></motion.div></AnimatePresence></div>
      </div>
    </div>
  )
}

export default function Home() {
  useTitle()
  const [params, setParams] = useSearchParams()
  const meta = useApi<Meta>('/meta').data
  const [q, setQ] = useState(params.get('q') ?? '')
  const list = useRef<HTMLElement>(null)
  const set = (k: string, v: string) => setParams((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); if (k !== 'page') n.delete('page'); return n }, { replace: k !== 'page', preventScrollReset: true })
  const mounted = useRef(false)
  useEffect(() => { if (!mounted.current) { mounted.current = true; return } const t = setTimeout(() => set('q', q.trim()), 250); return () => clearTimeout(t) }, [q])
  const query = new URLSearchParams([...params].filter(([k]) => ['q', 'subject', 'grade', 'mode', 'page', 'topic'].includes(k))).toString()
  const { data, error, loading, retry } = useApi<List>(`/ifp${query ? `?${query}` : ''}`)
  const active = [...params.keys()].some((k) => k !== 'page')
  const page = (n: number) => { set('page', n > 1 ? String(n) : ''); list.current?.scrollIntoView() }
  const h = 'Media interaktif untuk papan besar di kelas.'.split(' ')
  return (
    <>
      <section className="grid-lines relative isolate overflow-hidden bg-muted">
        <div className="wrap grid items-center gap-8 py-12 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div>
            <h1 className="text-[clamp(2.375rem,4.2vw,3.5rem)] leading-[1.08] tracking-[-0.04em]">{h.map((w, i) => <motion.span key={i} className="inline-block whitespace-pre" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: i * 0.045 }}>{w} </motion.span>)}<span className="text-secondary">Pilih topik, buka di IFP, langsung bermain.</span></h1>
            <p className="mt-5 max-w-[52ch] text-lg text-secondary">Untuk SD/MI dan SMP/MTs. Setiap media menunjukkan capaian dan tujuan pembelajaran yang didukungnya.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Button onClick={() => list.current?.scrollIntoView({ behavior: 'smooth' })}>Lihat katalog</Button><Button asChild variant="outline"><Link to="/kurikulum">Cari lewat kurikulum</Link></Button></div>
          </div>
          <Demo />
        </div>
      </section>

      <section ref={list} className="scroll-mt-20 py-14" aria-labelledby="katalog">
        <div className="wrap">
          <h2 id="katalog" className="text-[clamp(1.625rem,2.8vw,2.125rem)]">Katalog IFP. {meta && <span className="text-secondary">{meta.ifps} media, {meta.topics} topik kurikulum.</span>}</h2>
          <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1.2fr_1fr_1.2fr]">
            <Field label="Cari">{(id) => <div className="relative"><Icon icon={Search01Icon} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2" /><Input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Misalnya pecahan" className="pl-11" /></div>}</Field>
            <Field label="Mata pelajaran">{(id) => <Select id={id} value={params.get('subject') ?? ''} onChange={(e) => set('subject', e.target.value)}><option value="">Semua</option>{Object.entries(SUBJECTS).map(([k, s]) => <option key={k} value={k}>{s.name}</option>)}</Select>}</Field>
            <Field label="Kelas">{(id) => <Select id={id} value={params.get('grade') ?? ''} onChange={(e) => set('grade', e.target.value)}><option value="">Semua</option><option value="0">PAUD</option>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => <option key={g} value={g}>Kelas {g}</option>)}</Select>}</Field>
            <Field label="Cara bermain">{(id) => <Select id={id} value={params.get('mode') ?? ''} onChange={(e) => set('mode', e.target.value)}><option value="">Semua</option>{Object.entries(MODES).map(([k, m]) => <option key={k} value={k}>{m.name}</option>)}</Select>}</Field>
          </form>
          <div className="mt-5 flex min-h-11 flex-wrap items-center gap-4"><p role="status" className="text-secondary">{error ? '' : data ? `${data.total} media ditemukan` : 'Memuat katalog'}</p>{active && <Button variant="ghost" size="sm" onClick={() => { setQ(''); setParams({}, { replace: true, preventScrollReset: true }) }}>Hapus saringan</Button>}</div>
          {error ? <div className="mt-6 flex flex-wrap items-center gap-4"><p className="text-error">{error.message}</p><Button size="sm" variant="outline" onClick={retry}>Coba lagi</Button></div>
            : !data ? <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <CardSkeleton key={i} />)}</div>
            : data.total === 0 ? <p className="mt-10 max-w-[44ch] text-2xl tracking-[-0.02em]">Belum ada media yang cocok. <span className="text-secondary">Coba kata yang lebih umum atau hapus salah satu saringan.</span></p>
            : <motion.ul layout className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-busy={loading} style={{ opacity: loading ? 0.6 : 1 }}>{data.items.map((i, k) => <motion.li key={i.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: Math.min(k, 8) * 0.03 }}><Card i={i} /></motion.li>)}</motion.ul>}
          {data && data.pages > 1 && <nav aria-label="Halaman katalog" className="mt-10 flex items-center justify-center gap-4"><Button variant="outline" size="sm" disabled={data.page <= 1} onClick={() => page(data.page - 1)}>Sebelumnya</Button><span className="tnum text-secondary">{data.page} dari {data.pages}</span><Button variant="outline" size="sm" disabled={data.page >= data.pages} onClick={() => page(data.page + 1)}>Berikutnya</Button></nav>}
        </div>
      </section>

      <section className="bg-inverse py-16 text-on-inverse"><div className="wrap grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <h2 className="max-w-[24ch] text-[clamp(1.625rem,2.8vw,2.125rem)]">Butuh modul ajarnya juga? <span className="text-inverse-muted">Topik di sini memakai susunan yang sama dengan Pusat Modul.</span></h2>
        <a href={`${PUSAT_MODUL}/peta`} className="inline-flex h-12 w-fit items-center rounded-sm bg-on-inverse px-6 font-medium text-primary lg:justify-self-end">Buka Pusat Modul</a>
      </div></section>
    </>
  )
}
