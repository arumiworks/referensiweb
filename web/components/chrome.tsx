import { Header as Shell, HeaderContainer, HeaderGlobalAction, HeaderGlobalBar, HeaderMenuButton, HeaderMenuItem, HeaderName, HeaderNavigation, HeaderSideNavItems, SideNav, SideNavItems, SkipToContent } from '@carbon/react'
import Pause from '@carbon/icons-react/es/Pause'
import Play from '@carbon/icons-react/es/Play'
import { Link, useLocation } from 'react-router'
import { PUSAT_MODUL } from '../../shared/curriculum.ts'
import { useMotion } from '../lib/motion.tsx'

const LINKS = [['/', 'Katalog'], ['/kurikulum', 'Kurikulum'], ['/sumber', 'Sumber']] as const
export function Header() {
  const { still, toggle } = useMotion(), { pathname } = useLocation()
  const here = (to: string) => (to === '/' ? pathname === '/' || pathname.startsWith('/ifp/') : pathname.startsWith(to))
  return (
    <HeaderContainer render={({ isSideNavExpanded, onClickSideNavExpand }) => {
      const items = (close?: () => void) => LINKS.map(([to, name]) => <HeaderMenuItem key={to} as={Link} to={to} isActive={here(to)} {...(close ? { onClick: close } : {})}>{name}</HeaderMenuItem>)
      return (
        <Shell aria-label="Pusat IFP">
          <SkipToContent href="#isi">Langsung ke isi</SkipToContent>
          <HeaderMenuButton aria-label={isSideNavExpanded ? 'Tutup menu' : 'Buka menu'} onClick={onClickSideNavExpand} isActive={isSideNavExpanded} aria-expanded={isSideNavExpanded} />
          <HeaderName as={Link} to="/" prefix="">Pusat IFP</HeaderName>
          <HeaderNavigation aria-label="Utama">{items()}</HeaderNavigation>
          <HeaderGlobalBar><HeaderGlobalAction aria-label={still ? 'Jalankan animasi' : 'Jeda animasi'} tooltipAlignment="end" onClick={toggle}>{still ? <Play size={20} /> : <Pause size={20} />}</HeaderGlobalAction></HeaderGlobalBar>
          <SideNav aria-label="Menu" expanded={isSideNavExpanded} isPersistent={false} onSideNavBlur={onClickSideNavExpand} onOverlayClick={onClickSideNavExpand}><SideNavItems><HeaderSideNavItems>{items(onClickSideNavExpand)}</HeaderSideNavItems></SideNavItems></SideNav>
        </Shell>
      )
    }} />
  )
}
export const Footer = () => (
  <footer className="bg-muted">
    <div className="cds--css-grid py-10">
      <p className="type-body cds--css-grid-column cds--sm:col-span-4 cds--md:col-span-8 cds--lg:col-span-8 text-muted-foreground">Pusat IFP dibuat Arumi Works dengan lisensi MIT. Tidak ada data murid yang disimpan.</p>
      <div className="cds--css-grid-column cds--sm:col-span-4 cds--md:col-span-8 cds--lg:col-span-8 max-lg:mt-6"><nav aria-label="Lainnya" className="flex flex-wrap gap-x-6 lg:justify-end"><a className="cds--link py-1" href={`${PUSAT_MODUL}/peta`}>Pusat Modul</a><a className="cds--link py-1" href="/llms.txt">Panduan agent</a><a className="cds--link py-1" href="https://github.com/arumiworks/referensiweb">Kode sumber</a></nav></div>
    </div>
  </footer>
)
