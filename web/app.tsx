import { Component, Suspense, lazy, useEffect } from 'react'
import type { ReactNode } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import { Footer, Header } from './components/chrome.tsx'
import { Loading, Notice } from './components/states.tsx'
import Home from './pages/home.tsx'

const Detail = lazy(() => import('./pages/detail.tsx'))
const Play = lazy(() => import('./pages/play.tsx'))
const Curriculum = lazy(() => import('./pages/curriculum.tsx'))
const CurriculumOne = lazy(() => import('./pages/curriculum-one.tsx'))
const Studio = lazy(() => import('./pages/studio.tsx'))
const Sources = lazy(() => import('./pages/sources.tsx'))

class Guard extends Component<{ children: ReactNode; at: string }, { broken: boolean }> {
  override state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  override componentDidUpdate(p: { at: string }) { if (p.at !== this.props.at && this.state.broken) this.setState({ broken: false }) }
  override render() { return this.state.broken ? <Notice title="Halaman ini gagal ditampilkan" body="Muat ulang halaman. Kalau masih gagal, buka dari katalog." action={{ label: 'Muat ulang', run: () => location.reload() }} /> : this.props.children }
}
export function App() {
  const { pathname } = useLocation(), kind = useNavigationType()
  const play = /^\/(main|studio|ifp|kurikulum)\//.test(pathname) || pathname === '/' || pathname === '/kurikulum' || pathname === '/sumber'
  useEffect(() => { if (kind !== 'POP') scrollTo({ top: 0, behavior: 'instant' }) }, [pathname, kind])
  const routes = (
    <Guard at={pathname}><Suspense fallback={<Loading />}><Routes>
      <Route path="/" element={<Home />} /><Route path="/ifp/:id" element={<Detail />} /><Route path="/main/:id/:mode" element={<Play />} />
      <Route path="/kurikulum" element={<Curriculum />} /><Route path="/kurikulum/:id" element={<CurriculumOne />} /><Route path="/sumber" element={<Sources />} />
      <Route path="/studio/:name" element={<Studio />} />
      <Route path="*" element={<Notice title="Halaman ini tidak ada" body="Alamatnya mungkin salah ketik atau sudah berubah." action={{ label: 'Buka katalog', to: '/' }} />} />
    </Routes></Suspense></Guard>
  )
  if (play) return routes
  return <div className="flex min-h-dvh flex-col"><Header /><main id="isi" className="flex-1">{routes}</main><Footer /></div>
}
