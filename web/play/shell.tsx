import type { CarbonIconType } from '@carbon/icons-react'
import ArrowLeft from '@carbon/icons-react/es/ArrowLeft'
import ArrowRight from '@carbon/icons-react/es/ArrowRight'
import Maximize from '@carbon/icons-react/es/Maximize'
import Minimize from '@carbon/icons-react/es/Minimize'
import Pause from '@carbon/icons-react/es/Pause'
import Play from '@carbon/icons-react/es/Play'
import Restart from '@carbon/icons-react/es/Restart'
import { AnimatePresence, motion } from 'motion/react'
import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { bandOf } from '../../shared/age.ts'
import { coverOf } from '../../shared/media.ts'
import { MODES } from '../../shared/modes.ts'
import type { Ifp } from '../../shared/ifp.ts'
import type { Mode } from '../../shared/modes.ts'
import { cn } from '../lib/cn.ts'
import { useMotion } from '../lib/motion.tsx'
import { Player } from './engines/figures.tsx'
import { HOW } from './how.ts'
import { ENGINES } from './registry.tsx'
import { TEAMS, TeamShape } from './teams.tsx'
import type { Result } from './types.ts'
import { Act } from './ui.tsx'
import { Press } from './press.tsx'


type Phase = 'intro' | 'play' | 'done'

/**
 * The one frame every IFP lives in: goal on top, board in the middle, controls at the bottom edge
 * where children and seated players can reach them. Engines only draw the board.
 */
export function PlayShell({ ifp, mode, goal, embedded, autoStart }: { ifp: Ifp; mode: Mode; goal?: string; embedded: boolean; autoStart?: boolean }) {
  const m = MODES[mode]
  const [min, max] = m.teams
  const [phase, setPhase] = useState<Phase>(autoStart ? 'play' : 'intro')
  const [teams, setTeams] = useState<number>(min)
  const [round, setRound] = useState(0)
  const [status, setStatus] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const { still, toggle } = useMotion()
  const go = useNavigate()
  const root = useRef<HTMLDivElement>(null)
  const [full, setFull] = useState(false)
  useEffect(() => {
    const on = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])
  const start = () => { setResult(null); setStatus(''); setRound((r) => r + 1); setPhase('play') }
  const finish = useCallback((r: Result) => { setResult(r); setPhase('done') }, [])
  const Engine = ENGINES[mode], cover = coverOf(ifp), band = bandOf(ifp.grades)

  return (
    <div ref={root} className="play text-ink" data-band={bandOf(ifp.grades)} data-embedded={embedded || undefined}>
      <header className="flex items-center gap-[1em] border-b border-line bg-surface px-[1.2em] py-[0.6em]">
        <h1 className="min-w-0 truncate text-[1.15em]">{ifp.title} <span className="text-muted-foreground">{m.name}</span></h1>
        <p className="tnum ml-auto shrink-0 text-muted-foreground" aria-live="polite">{phase === 'play' ? status : ''}</p>
      </header>

      <main className="relative min-h-0 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {phase === 'intro' && (
            <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid h-full content-center-safe gap-[1.6em] overflow-y-auto px-[1.4em] py-[1.2em] lg:grid-cols-[1.1fr_1fr] lg:items-center lg:px-[4em]">
              <div>
                {cover ? <img src={cover.url} alt={cover.alt} className="mb-[1em] aspect-[4/3] max-h-[42vh] max-w-full object-cover" /> : band !== 'teen' && <Cast />}
                <h2 className="text-[2.8em] leading-tight font-light">{ifp.title}</h2>
                <p className="mt-[0.5em] text-[1.4em] text-muted-foreground">{m.about}</p>
                {goal && <p className="mt-[1em] max-w-[34em] text-[1.1em]"><b className="block font-semibold">Tujuan belajar</b>{goal}</p>}
              </div>
              <div className="bg-surface p-[1.5em]">
                <ol className="grid gap-[0.8em] text-[1.15em]">
                  {HOW[mode].map((s, i) => <li key={s} className="flex gap-[0.8em]"><span className="grid size-[1.7em] shrink-0 place-items-center rounded-full border-2 border-ink text-[0.9em] font-semibold">{i + 1}</span><span className="pt-[0.1em]">{s}</span></li>)}
                </ol>
                {max > min && (
                  <fieldset className="mt-[1.4em]">
                    <legend className="mb-[0.5em] font-medium">Jumlah tim</legend>
                    <div className="flex flex-wrap gap-[0.5em]">
                      {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
                        <Press key={n} aria-pressed={teams === n} onPress={() => setTeams(n)} className={cn('flex min-h-[3.2em] min-w-[3.6em] items-center justify-center gap-[0.3em] border-2 px-[0.8em] font-medium', teams === n ? 'border-ink bg-picked' : 'border-line-strong')}>
                          {n}<span className="flex gap-[0.15em]">{Array.from({ length: n }, (_, t) => <TeamShape key={t} team={t} className="size-[0.9em]" />)}</span>
                        </Press>
                      ))}
                    </div>
                  </fieldset>
                )}
                <div className="mt-[1.4em] grid"><Act wide onPress={start}>Mulai<ArrowRight size="1.2em" /></Act></div>
              </div>
            </motion.div>
          )}
          {phase === 'play' && (
            <motion.div key={`play-${round}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <Suspense fallback={<p className="grid h-full place-items-center text-muted-foreground">Menyiapkan papan</p>}><Engine ifp={ifp} teams={teams} setStatus={setStatus} finish={finish} /></Suspense>
            </motion.div>
          )}
          {phase === 'done' && result && <Done key="done" cheer={band !== 'teen' && !still} result={result} teams={teams} onAgain={start} />}
        </AnimatePresence>
      </main>

      <footer className="flex items-center gap-[0.4em] border-t border-line bg-surface px-[0.8em] py-[0.4em]">
        {!embedded && <Control icon={ArrowLeft} label="Keluar" onPress={() => go(`/ifp/${ifp.id}`)} />}
        {phase !== 'intro' && <Control icon={Restart} label="Ulangi" onPress={() => setPhase('intro')} />}
        <span className="ml-auto" />
        <Control icon={still ? Play : Pause} label={still ? 'Jalankan animasi' : 'Jeda animasi'} onPress={toggle} />
        <Control icon={full ? Minimize : Maximize} label={full ? 'Layar biasa' : 'Layar penuh'} onPress={() => { if (full) void document.exitFullscreen(); else void root.current?.requestFullscreen?.().catch(() => {}) }} />
      </footer>
    </div>
  )
}

const Control = ({ icon: Icon, label, onPress }: { icon: CarbonIconType; label: string; onPress: () => void }) => (
  <Press onPress={onPress} aria-label={label} className="flex min-h-[max(2.8em,44px)] min-w-[max(2.8em,44px)] items-center justify-center gap-[0.5em] px-[0.8em] font-medium hover:bg-muted">
    <Icon size="1.3em" /><span className="max-sm:hidden">{label}</span>
  </Press>
)

/** The four team characters, waving from the start screen of the younger classes. */
const Cast = () => <div className="mb-[0.8em] flex h-[8em] items-end gap-[0.4em] max-lg:h-[6em]" aria-hidden="true">{[0, 1, 2, 3].map((t) => <motion.div key={t} className="h-full" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.08 * t, type: 'spring', stiffness: 220, damping: 16 }}><Player team={t} className="h-full" /></motion.div>)}</div>
const CONFETTI = Array.from({ length: 28 }, (_, i) => ({ x: (i * 37) % 100, d: ((i * 13) % 10) / 14, t: i % 4 }))
function Done({ result, teams, onAgain, cheer }: { result: Result; teams: number; onAgain: () => void; cheer: boolean }) {
  const w = result.winners
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative grid h-full content-center-safe gap-[1.4em] overflow-x-hidden overflow-y-auto px-[1.4em] py-[1.2em] lg:px-[4em]">
      {cheer && CONFETTI.map((c, i) => <motion.span key={i} aria-hidden="true" className="pointer-events-none absolute top-0" style={{ left: `${c.x}%` }} initial={{ y: '-3em', rotate: 0, opacity: 1 }} animate={{ y: '60vh', rotate: 260, opacity: 0 }} transition={{ duration: 2.2, delay: c.d, ease: 'easeIn' }}><TeamShape team={c.t} className="size-[1.1em]" /></motion.span>)}
      <div className="text-center">
        {w && teams > 1 && (
          <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 14 }} className="mb-[0.6em] flex justify-center gap-[0.5em]">
            {w.map((t) => <Player key={t} team={t} arms="cheer" className="h-[9em]" />)}
          </motion.div>
        )}
        <h2 className="text-[2.8em] leading-tight font-light">{w && teams > 1 ? (w.length > 1 ? 'Hasilnya seri' : `${TEAMS[w[0]!]!.name} menang`) : 'Selesai'}</h2>
        <p className="mt-[0.4em] text-[1.4em] text-muted-foreground">{result.summary}</p>
      </div>
      {result.review && result.review.length > 0 && (
        <div className="mx-auto w-full max-w-[44em] bg-surface p-[1.3em]">
          <h3 className="text-[1.2em] font-semibold">Bahas lagi bersama kelas</h3>
          <dl className="mt-[0.7em] divide-y divide-line">{result.review.map((r) => <div key={r.q} className="grid gap-x-[1.5em] py-[0.5em] sm:grid-cols-[1.6fr_1fr]"><dt className="text-muted-foreground">{r.q}</dt><dd className="font-medium">{r.a}</dd></div>)}</dl>
        </div>
      )}
      <div className="flex justify-center"><Act onPress={onAgain}>Main lagi</Act></div>
    </motion.div>
  )
}
