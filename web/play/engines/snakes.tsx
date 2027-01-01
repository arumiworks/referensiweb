import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { AnswerPad } from '../answer-pad.tsx'
import { useAfter, useMaker, useMissed } from '../hooks.ts'
import { SHAPES, TEAMS, TeamName } from '../teams.tsx'
import type { PlayProps } from '../types.ts'
import { Die } from './dice.tsx'
import { Press } from '../press.tsx'


const SIZE = 6
const LAST = SIZE * SIZE
const JUMPS: Record<number, number> = { 3: 14, 8: 20, 18: 31, 16: 5, 26: 11, 34: 22 }
const cell = (n: number) => { const row = Math.floor((n - 1) / SIZE); const c = (n - 1) % SIZE; return { x: (row % 2 ? SIZE - 1 - c : c) + 0.5, y: SIZE - 1 - row + 0.5 } }

export default function Snakes({ ifp, teams, setStatus, finish }: PlayProps) {
  const next = useMaker(ifp)
  const missed = useMissed()
  const after = useAfter()
  const [pos, setPos] = useState(() => Array<number>(teams).fill(1))
  const [turn, setTurn] = useState(0)
  const [q, setQ] = useState(next)
  const [phase, setPhase] = useState<'ask' | 'roll' | 'move'>('ask')
  const [die, setDie] = useState({ v: 1, spin: 0 })
  const [note, setNote] = useState('')
  const turns = useRef(0)
  useEffect(() => setStatus(`Giliran ${TEAMS[turn]!.name}`), [turn, setStatus])
  const pass = () => { turns.current++; setTurn((turn + 1) % teams); setQ(next()); setPhase('ask'); setNote('') }
  const answered = (ok: boolean) => { if (ok) setPhase('roll'); else { missed.add(q); pass() } }
  const roll = () => {
    const v = 1 + Math.floor(Math.random() * 6)
    setDie((d) => ({ v, spin: d.spin + 1 })); setPhase('move')
    const from = pos[turn]!
    const to = Math.min(LAST, from + v)
    const put = (n: number) => setPos((p) => p.map((x, i) => (i === turn ? n : x)))
    for (let s = from + 1; s <= to; s++) after(() => put(s), 500 + (s - from) * 260)
    const end = 500 + (to - from) * 260 + 400
    const jump = JUMPS[to]
    if (jump) after(() => { put(jump); setNote(jump > to ? `Naik tangga ke petak ${jump}.` : `Turun lewat ular ke petak ${jump}.`) }, end)
    after(() => { if (to >= LAST) finish({ winners: [turn], summary: `Sampai di petak ${LAST} lebih dulu.`, review: missed.list() }); else pass() }, end + (jump ? 1600 : 300))
  }
  return (
    <div className="grid h-full min-h-0 grid-rows-[minmax(0,1fr)_minmax(0,1fr)] gap-[1em] p-[1em] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:grid-rows-1">
      <svg viewBox="-0.1 -0.1 6.2 6.2" className="mx-auto h-full max-w-full" role="img" aria-label="Papan ular tangga 36 petak">
        {Array.from({ length: LAST }, (_, i) => { const { x, y } = cell(i + 1); return <g key={i}><rect x={x - 0.48} y={y - 0.48} width="0.96" height="0.96" rx="0.05" fill={i === LAST - 1 ? '#161616' : (x + y) % 2 === 1 ? '#fff' : '#e0e0e0'} stroke="#e0e0e0" strokeWidth="0.02" /><text x={x - 0.4} y={y - 0.2} fontSize="0.22" fill={i === LAST - 1 ? '#fff' : '#525252'}>{i + 1}</text></g> })}
        {Object.entries(JUMPS).map(([a, b]) => {
          const p = cell(Number(a)), z = cell(b)
          if (b > Number(a)) { const dx = z.x - p.x, dy = z.y - p.y, l = Math.hypot(dx, dy), nx = (-dy / l) * 0.13, ny = (dx / l) * 0.13; return <g key={a} stroke="#8a6a3f" strokeWidth="0.06" strokeLinecap="round"><path d={`M${p.x + nx} ${p.y + ny}L${z.x + nx} ${z.y + ny}M${p.x - nx} ${p.y - ny}L${z.x - nx} ${z.y - ny}`} />{Array.from({ length: Math.round(l / 0.3) }, (_, i) => { const t = (i + 0.5) / Math.round(l / 0.3); return <path key={i} d={`M${p.x + dx * t + nx} ${p.y + dy * t + ny}L${p.x + dx * t - nx} ${p.y + dy * t - ny}`} /> })}</g> }
          const mx = (p.x + z.x) / 2, my = (p.y + z.y) / 2
          return <g key={a}><path d={`M${p.x} ${p.y}Q${mx + 0.7} ${(p.y + my) / 2} ${mx} ${my}T${z.x} ${z.y}`} fill="none" stroke="#198038" strokeWidth="0.16" strokeLinecap="round" /><circle cx={p.x} cy={p.y} r="0.15" fill="#198038" /><circle cx={p.x - 0.05} cy={p.y - 0.04} r="0.03" fill="#fff" /><circle cx={p.x + 0.05} cy={p.y - 0.04} r="0.03" fill="#fff" /></g>
        })}
        {pos.map((n, t) => { const { x, y } = cell(n); return <motion.g key={t} initial={false} animate={{ x: x - 0.32 + (t % 2) * 0.34, y: y - 0.14 + Math.floor(t / 2) * 0.28 }} transition={{ duration: 0.22 }}><circle cx="0.16" cy="0.16" r="0.19" fill="#fff" stroke="#161616" strokeWidth="0.02" /><g transform="scale(0.01333)" fill={TEAMS[t]!.color}>{SHAPES[t]}</g></motion.g> })}
      </svg>
      <div className="flex min-h-0 flex-col gap-[0.8em]">
        <div className="flex flex-wrap gap-[0.4em]">{pos.map((n, t) => <TeamName key={t} team={t} score={n} active={t === turn} />)}</div>
        <div className="min-h-0 flex-1">
          {phase === 'ask' ? <AnswerPad question={q} onDone={answered} /> : (
            <div className="grid h-full place-content-center justify-items-center gap-[1em]">
              <Die value={die.v} spin={die.spin} className="size-[8em]" />
              {phase === 'roll' ? <Press onPress={roll} className="t-answer key bg-action hover:bg-action-hover px-[2em] text-white">Lempar dadu</Press> : <p className="t-answer min-h-[3.6em]" role="status">{note || `Maju ${die.v} petak`}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
