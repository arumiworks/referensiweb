import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './app.tsx'
import { MotionProvider } from './lib/motion.tsx'
import './styles.css'
import './carbon.scss'

// After a deploy, an open page can ask for a file that no longer exists. Load the new version once.
addEventListener('vite:preloadError', (e) => {
  const last = Number(sessionStorage.getItem('reloaded') ?? 0)
  if (Date.now() - last > 30_000) { e.preventDefault(); sessionStorage.setItem('reloaded', String(Date.now())); location.reload() }
})
// Right after a deploy an open page can ask for a file that is gone. Reload once to get the new list.
window.addEventListener('vite:preloadError', (e) => { const last = Number(sessionStorage.getItem('reload') ?? 0); if (Date.now() - last > 30_000) { e.preventDefault(); sessionStorage.setItem('reload', String(Date.now())); location.reload() } })

createRoot(document.getElementById('root')!).render(<StrictMode><MotionProvider><BrowserRouter><App /></BrowserRouter></MotionProvider></StrictMode>)
