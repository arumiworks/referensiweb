import { PauseIcon, PlayIcon } from '@hugeicons/core-free-icons'
import { Link, NavLink } from 'react-router'
import { PUSAT_MODUL } from '../../shared/curriculum.ts'
import { cn } from '../lib/cn.ts'
import { useMotion } from '../lib/motion.tsx'
import { Icon } from './icon.tsx'

const LINKS = [['/', 'Katalog'], ['/kurikulum', 'Kurikulum'], ['/sumber', 'Sumber']] as const
export function Header() {
  const { still, toggle } = useMotion()
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
      <div className="wrap flex h-16 items-center gap-2 sm:gap-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5 text-lg font-semibold tracking-[-0.03em]"><img src="/icon.svg" alt="" className="size-7" /><span className="max-sm:sr-only">Pusat IFP</span></Link>
        <nav aria-label="Utama" className="ml-auto flex items-center sm:ml-4 sm:gap-1">{LINKS.map(([to, name]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cn('grid min-h-11 place-items-center rounded-sm px-2.5 text-[15px] font-medium sm:px-3', isActive ? 'text-primary underline decoration-2 underline-offset-8' : 'text-secondary hover:text-primary')}>{name}</NavLink>)}</nav>
        <button type="button" onClick={toggle} aria-label={still ? 'Jalankan animasi' : 'Jeda animasi'} className="grid size-11 shrink-0 place-items-center rounded-sm hover:bg-muted sm:ml-auto"><Icon icon={still ? PlayIcon : PauseIcon} /></button>
      </div>
    </header>
  )
}
export const Footer = () => (
  <footer className="border-t border-line">
    <div className="wrap grid gap-6 py-10 text-[15px] text-secondary sm:grid-cols-[1fr_auto]">
      <p className="max-w-[60ch]">Pusat IFP dibuat Arumi Works, kodenya berlisensi MIT. Isinya masih draf sampai diperiksa guru. Tidak ada data murid yang disimpan.</p>
      <nav aria-label="Lainnya" className="flex flex-wrap gap-x-6 gap-y-2 font-medium text-primary"><a className="py-2 underline-offset-4 hover:underline" href={`${PUSAT_MODUL}/peta`}>Pusat Modul</a><a className="py-2 underline-offset-4 hover:underline" href="/llms.txt">Panduan agent</a><a className="py-2 underline-offset-4 hover:underline" href="https://github.com/arumiworks/referensiweb">Kode sumber</a></nav>
    </div>
  </footer>
)
