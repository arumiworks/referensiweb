import { Button, Column, Grid, PaginationNav, Search, Select, SelectItem } from '@carbon/react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { MODES } from '../../shared/modes.ts'
import { SUBJECTS } from '../../shared/subjects.ts'
import { Card, CardSkeleton } from '../components/ifp-card.tsx'
import { useApi, useTitle } from '../lib/api.ts'
import type { IfpCard } from '../lib/api.ts'
import { useMotion } from '../lib/motion.tsx'
import { Player } from '../play/engines/figures.tsx'

type List = { total: number; page: number; pages: number; items: IfpCard[] }

const DEMO = [['7 × 8 = …', ['54', '56', '63', '48'], 1], ['Tumbuhan membuat makanan lewat …', ['respirasi', 'fotosintesis', 'penyerbukan', 'penguapan'], 1], ['3/4 sama dengan …', ['0,34', '0,25', '0,75', '1,33'], 2], ['Lawan kata "rajin" adalah …', ['cerdas', 'malas', 'tekun', 'pandai'], 1]] as const
/** The tug of war, playing itself, so visitors see the product before they read about it. */
function Demo() {
  const { still } = useMotion()
  const [t, setT] = useState(0)
  useEffect(() => { if (still) return; const k = setInterval(() => setT((x) => x + 1), 1500); return () => clearInterval(k) }, [still])
  const n = Math.floor(t / 2) % DEMO.length, shown = t % 2 === 1 || still, [q, o, a] = DEMO[n]!, pull = [0, -5, 2, -8][n]! + (shown ? -5 : 0)
  return (
    <div aria-hidden="true">
      <div className="overflow-hidden border-8 border-ink bg-surface">
        <div className="relative h-32 overflow-hidden border-b border-line sm:h-36"><div className="absolute inset-x-0 bottom-0 h-[20%] bg-muted" /><span className="absolute bottom-[20%] left-1/2 h-[50%] w-px bg-ink" /><motion.div className="absolute inset-x-0 bottom-[12%] h-[62%]" animate={{ x: `${pull}%` }} transition={{ type: 'spring', stiffness: 70, damping: 13 }}><div className="absolute top-[45%] left-[12%] h-1.5 w-[76%] rounded-full bg-[#b08850]" />{[0, 1, 2].map((i) => <div key={i} className="absolute h-full" style={{ left: `${10 + i * 9}%`, transform: `rotate(${shown ? -16 : -6}deg)`, transition: 'transform .4s' }}><Player team={0} arms="pull" className="h-full" /></div>)}{[0, 1, 2].map((i) => <div key={i} className="absolute h-full" style={{ right: `${10 + i * 9}%`, transform: 'rotate(6deg)' }}><Player team={1} arms="pull" className="h-full -scale-x-100" /></div>)}</motion.div></div>
        <div className="p-4 sm:p-6"><AnimatePresence mode="wait" initial={false}><motion.div key={n} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><p className="flex h-14 items-center justify-center text-center text-lg leading-tight sm:text-2xl">{q}</p><div className="mt-3 grid grid-cols-2 gap-2">{o.map((x, i) => <span key={x} className={`truncate border-2 px-3 py-2.5 text-[15px] font-medium transition-colors ${shown && i === a ? 'border-correct bg-correct text-white' : shown ? 'border-line text-muted-foreground' : 'border-line-strong'}`}>{x}</span>)}</div></motion.div></AnimatePresence></div>
      </div>
    </div>
  )
}

const PAGES: Record<string, string> = { 'carbon.pagination-nav.next': 'Berikutnya', 'carbon.pagination-nav.previous': 'Sebelumnya', 'carbon.pagination-nav.item': 'Halaman', 'carbon.pagination-nav.active': 'Sedang dibuka', 'carbon.pagination-nav.of': 'dari' }
const CARDS = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'

export default function Home() {
  useTitle()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const list = useRef<HTMLElement>(null)
  const set = (k: string, v: string) => setParams((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); if (k !== 'page') n.delete('page'); return n }, { replace: k !== 'page', preventScrollReset: true })
  const mounted = useRef(false)
  useEffect(() => { if (!mounted.current) { mounted.current = true; return } const t = setTimeout(() => set('q', q.trim()), 250); return () => clearTimeout(t) }, [q])
  const query = new URLSearchParams([...params].filter(([k]) => ['q', 'subject', 'grade', 'mode', 'page', 'topic'].includes(k))).toString()
  const { data, error, loading, retry } = useApi<List>(`/ifp${query ? `?${query}` : ''}`)
  const { data: totals } = useApi<{ modes: { id: string; ifps: number }[] }>('/meta')
  const empty = new Set(totals?.modes.filter((m) => m.ifps === 0).map((m) => m.id))
  const active = [...params.keys()].some((k) => k !== 'page')
  const filter = (k: string, label: string, options: [string, string][]) => (
    <Column sm={4} md={2} lg={3}><Select id={`saring-${k}`} labelText={label} size="lg" value={params.get(k) ?? ''} onChange={(e) => set(k, e.target.value)}><SelectItem value="" text="Semua" />{options.map(([v, t]) => <SelectItem key={v} value={v} text={t} />)}</Select></Column>
  )
  return (
    <>
      <section className="mt-12 bg-muted">
        <Grid className="items-center py-10 lg:py-12">
          <Column sm={4} md={8} lg={8}>
            <h1 className="type-page">Media interaktif untuk papan di kelas</h1>
            <p className="type-lead mt-4 text-muted-foreground">Untuk SD/MI dan SMP/MTs. Setiap media menunjukkan capaian dan tujuan pembelajaran yang didukungnya.</p>
          </Column>
          <Column sm={4} md={8} lg={{ span: 7, offset: 9 }} className="max-lg:mt-8"><Demo /></Column>
        </Grid>
      </section>

      <section ref={list} className="scroll-mt-12 pt-10 pb-20" aria-labelledby="katalog">
        <h2 id="katalog" className="sr-only">Katalog</h2>
        <Grid as="form" role="search" onSubmit={(e: React.FormEvent) => e.preventDefault()} className="items-end gap-y-4">
          <Column sm={4} md={8} lg={7}><Search size="lg" labelText="Cari media" placeholder="Cari media, misalnya pecahan" closeButtonLabelText="Kosongkan pencarian" value={q} onChange={(e) => setQ(e.target.value)} /></Column>
          {filter('subject', 'Mata pelajaran', Object.entries(SUBJECTS).map(([k, s]) => [k, s.name]))}
          {filter('grade', 'Kelas', [['0', 'PAUD'], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g): [string, string] => [`${g}`, `Kelas ${g}`])])}
          {filter('mode', 'Cara bermain', Object.entries(MODES).filter(([k]) => !empty.has(k)).map(([k, m]) => [k, m.name]))}
        </Grid>
        <Grid><Column sm={4} md={8} lg={16}>
          <div className="mt-4 mb-4 flex min-h-12 items-center justify-between gap-4"><p role="status" className="type-body text-muted-foreground">{error ? '' : data ? `${data.total} media` : 'Memuat katalog'}</p>{active && <Button kind="ghost" onClick={() => { setQ(''); setParams({}, { replace: true, preventScrollReset: true }) }}>Hapus saringan</Button>}</div>
          {error ? <div><p className="type-lead mb-4">{error.message}</p><Button kind="tertiary" onClick={retry}>Coba lagi</Button></div>
            : !data ? <div className={CARDS}>{Array.from({ length: 8 }, (_, i) => <CardSkeleton key={i} />)}</div>
            : data.total === 0 ? <div className="py-8"><p className="type-group">Belum ada media yang cocok</p><p className="type-lead mt-2 text-muted-foreground">Coba kata yang lebih umum atau hapus salah satu saringan.</p></div>
            : <motion.ul layout className={CARDS} aria-busy={loading} style={{ opacity: loading ? 0.6 : 1 }}>{data.items.map((i, k) => <motion.li key={i.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: Math.min(k, 8) * 0.03 }}><Card i={i} /></motion.li>)}</motion.ul>}
          {data && data.pages > 1 && <div className="mt-8 flex justify-center"><PaginationNav aria-label="Halaman katalog" size="lg" totalItems={data.pages} page={data.page - 1} itemsShown={5} disableOverflow translateWithId={(id) => PAGES[id] ?? id} onChange={(n) => { if (n + 1 === data.page) return; set('page', n ? `${n + 1}` : ''); list.current?.scrollIntoView() }} /></div>}
        </Column></Grid>
      </section>
    </>
  )
}
