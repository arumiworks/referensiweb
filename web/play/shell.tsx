import { AnimatePresence, motion } from 'motion/react'
import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { bandOf } from '../../shared/age.ts'
import type { Ifp } from '../../shared/ifp.ts'
import type { Mode } from '../../shared/modes.ts'
import { MODES } from '../../shared/modes.ts'
import { GamePicture } from '../components/game-picture.tsx'
import { Icon } from '../components/icon.tsx'
import { cn } from '../lib/cn.ts'
import { useMotion } from '../lib/motion.tsx'
import { Cheer, Confetti } from './confetti.tsx'
import { Player } from './engines/figures.tsx'
import { HOW } from './how.ts'
import { Press } from './press.tsx'
import { ENGINES } from './registry.tsx'
import { TEAMS, TeamShape } from './teams.tsx'
import type { Result } from './types.ts'
import { Act } from './ui.tsx'

type Phase = 'intro' | 'play' | 'done'

/**
 * The one frame every IFP lives in: goal on top, board in the middle, controls at the bottom edge
 * where children and seated players can reach them. Engines only draw the board.
 */
export function PlayShell({
  ifp,
  mode,
  goal,
  embedded,
  autoStart,
  backTo,
}: {
  ifp: Ifp
  mode: Mode
  goal?: string
  embedded: boolean
  autoStart?: boolean
  backTo?: string
}) {
  const m = MODES[mode]
  const [min, max] = mode === 'tool' && ifp.tool === 'chain' ? ([2, 2] as const) : m.teams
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
  const start = () => {
    setResult(null)
    setStatus('')
    setRound((r) => r + 1)
    setPhase('play')
  }
  const finish = useCallback((r: Result) => {
    setResult(r)
    setPhase('done')
  }, [])
  const Engine = ENGINES[mode],
    band = bandOf(ifp.grades)
  const cheer = band !== 'teen' && !still
  const leave = backTo ?? `/ifp/${ifp.id}`

  return (
    <div className="play-stage">
      <Cheer value={cheer}>
        <div ref={root} className="play text-foreground" data-band={band} data-kind={m.kind} data-embedded={embedded || undefined}>
          <main className="relative min-h-0 overflow-hidden">
            {phase === 'play' && (
              <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-[1em] px-[1.2em] pt-[0.7em]">
                <h1 className="min-w-0 truncate font-display text-[1.35em] font-bold">{ifp.title}</h1>
                <p className="tnum shrink-0 font-display text-[1.2em] font-bold" aria-live="polite">
                  {status}
                </p>
              </header>
            )}
            <AnimatePresence mode="wait" initial={false}>
              {phase === 'intro' && (
                <motion.div
                  key="intro"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid h-full grid-cols-[1.15fr_1fr] items-center gap-[1.6em] px-[2.2em] py-[1.2em]"
                >
                  <div className="flex min-h-0 flex-col">
                    <GamePicture mode={mode} ifp={ifp} large className="aspect-[4/3] w-full max-w-[28em] rounded-[1.2em]" />
                    <h2 className="mt-[0.5em] font-display text-[2em] leading-tight font-extrabold">{m.name}</h2>
                    <p className="text-[1.2em] font-bold">{ifp.title}</p>
                    {goal && (
                      <p className="mt-[0.4em] max-w-[28em] text-[1.02em]">
                        <b className="block font-display font-bold">Tujuan belajar</b>
                        {goal}
                      </p>
                    )}
                    {band !== 'teen' && <Cast />}
                  </div>
                  <div className="flex h-full flex-col justify-center rounded-[1.2em] bg-card p-[1.4em] shadow-[0_0.3em_0_var(--color-border)]">
                    <ol className="grid gap-[0.8em] text-[1.15em]">
                      {HOW[mode].map((s, i) => (
                        <li key={s} className="flex gap-[0.8em]">
                          <span className="grid size-[1.8em] shrink-0 place-items-center rounded-full bg-primary font-display text-[0.95em] font-bold text-white">
                            {i + 1}
                          </span>
                          <span className="pt-[0.15em] font-semibold">{s}</span>
                        </li>
                      ))}
                    </ol>
                    {max > min && (
                      <fieldset className="mt-[1.2em]">
                        <legend className="mb-[0.5em] font-display font-bold">Jumlah tim</legend>
                        <div className="flex flex-wrap gap-[0.5em]">
                          {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
                            <Press
                              key={n}
                              aria-pressed={teams === n}
                              onPress={() => setTeams(n)}
                              className={cn(
                                'btn flex min-h-[3.2em] min-w-[3.6em] items-center justify-center gap-[0.3em] px-[0.8em] font-display font-bold',
                                teams === n ? 'btn-main' : 'btn-quiet',
                              )}
                            >
                              {n}
                              <span className="flex gap-[0.15em]">
                                {Array.from({ length: n }, (_, t) => (
                                  <TeamShape key={t} team={t} className="size-[0.9em]" {...(teams === n ? { color: '#fff' } : {})} />
                                ))}
                              </span>
                            </Press>
                          ))}
                        </div>
                      </fieldset>
                    )}
                    <div className="mt-auto grid pt-[1.2em]">
                      <Act wide onPress={start}>
                        Mulai
                        <Icon name="next" size="1.2em" />
                      </Act>
                    </div>
                  </div>
                </motion.div>
              )}
              {phase === 'play' && (
                <motion.div key={`play-${round}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full pt-[2.4em]">
                  <Suspense fallback={<p className="grid h-full place-items-center text-muted-foreground">Menyiapkan papan</p>}>
                    <Engine ifp={ifp} teams={teams} setStatus={setStatus} finish={finish} />
                  </Suspense>
                </motion.div>
              )}
              {phase === 'done' && result && <Done key="done" cheer={cheer} result={result} teams={teams} onAgain={start} onOther={() => go(leave)} />}
            </AnimatePresence>
          </main>

          <footer className="flex items-center gap-[0.5em] px-[0.7em] py-[0.45em]">
            {!embedded && <Control icon="back" label="Keluar" onPress={() => go(leave)} />}
            {phase !== 'intro' && <Control icon="again" label="Ulangi" onPress={() => setPhase('intro')} />}
            <span className="ml-auto" />
            <Control icon={still ? 'play' : 'pause'} label={still ? 'Jalankan gerak' : 'Jeda gerak'} onPress={toggle} />
            <Control
              icon={full ? 'small' : 'full'}
              label={full ? 'Layar biasa' : 'Layar penuh'}
              onPress={() => {
                if (full) void document.exitFullscreen()
                else void root.current?.requestFullscreen?.().catch(() => {})
              }}
            />
          </footer>
        </div>
      </Cheer>
    </div>
  )
}

const Control = ({ icon, label, onPress }: { icon: 'back' | 'again' | 'pause' | 'play' | 'full' | 'small'; label: string; onPress: () => void }) => (
  <Press
    onPress={onPress}
    aria-label={label}
    className="btn btn-quiet flex min-h-[2.8em] min-w-[2.8em] items-center justify-center gap-[0.45em] px-[0.8em] font-display font-bold"
  >
    <Icon name={icon} size="1.2em" />
    <span>{label}</span>
  </Press>
)

/** The four team characters, waving from the start screen of the younger classes. */
const Cast = () => (
  <div className="mt-[0.4em] flex h-[5.2em] items-end gap-[0.3em]" aria-hidden="true">
    {[0, 1, 2, 3].map((t) => (
      <motion.div
        key={t}
        className="h-full"
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.08 * t, type: 'spring', stiffness: 220, damping: 16 }}
      >
        <Player team={t} arms="cheer" className="h-full w-[3.2em]" />
      </motion.div>
    ))}
  </div>
)

function Done({ result, teams, onAgain, onOther, cheer }: { result: Result; teams: number; onAgain: () => void; onOther: () => void; cheer: boolean }) {
  const w = result.winners
  const order = w ? [...w, ...Array.from({ length: teams }, (_, i) => i).filter((i) => !w.includes(i))] : []
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative grid h-full content-center gap-[1.2em] overflow-hidden px-[2.4em] py-[1.2em]"
    >
      <Confetti show={cheer} />
      <div className="text-center">
        {w && teams > 1 && (
          <motion.div
            initial={{ scale: 0.6 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 160, damping: 14 }}
            className="mb-[0.5em] flex justify-center gap-[0.5em]"
          >
            {w.map((t) => (
              <Player key={t} team={t} arms="cheer" className="h-[8em]" />
            ))}
          </motion.div>
        )}
        <h2 className="font-display text-[2.4em] leading-tight font-extrabold">{result.summary}</h2>
        {order.length > 0 && (
          <ol className="mx-auto mt-[0.7em] flex max-w-[40em] flex-wrap justify-center gap-[0.5em]">
            {order.map((t) => (
              <li key={t} className="min-w-[12em]">
                <span className={cn('flex items-center gap-[0.4em] rounded-full px-[0.8em] py-[0.35em] font-display font-bold text-white', TEAMS[t]!.bg)}>
                  <TeamShape team={t} color="#fff" />
                  {TEAMS[t]!.name}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
      {result.review && result.review.length > 0 && (
        <div className="mx-auto w-full max-w-[44em] rounded-[1.1em] bg-card p-[1.2em] shadow-[0_0.25em_0_var(--color-border)]">
          <h3 className="font-display text-[1.2em] font-bold">Bahas lagi bersama kelas</h3>
          <dl className="mt-[0.6em] divide-y divide-border">
            {result.review.slice(0, 5).map((r) => (
              <div key={r.q} className="grid grid-cols-[1.6fr_1fr] gap-x-[1.5em] py-[0.45em]">
                <dt className="text-muted-foreground">{r.q}</dt>
                <dd className="font-bold">{r.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      <div className="flex justify-center gap-[0.7em]">
        <Act onPress={onAgain}>Main lagi</Act>
        <Act quiet onPress={onOther}>
          Pilih permainan lain
        </Act>
      </div>
    </motion.div>
  )
}
