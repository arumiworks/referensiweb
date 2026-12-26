import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import type { PlayProps } from '../types.ts'
import { Act, Bench } from '../ui.tsx'

/** A mission is checked only when the class presses the button, so sliding past the answer does not count. */
export interface Mission { ask: string; ok: boolean; why: string }

export function Lab({ board, missions, children, setStatus, finish }: Pick<PlayProps, 'setStatus' | 'finish'> & { board: ReactNode; missions: Mission[]; children: ReactNode }) {
  const [n, setN] = useState(0)
  const [state, setState] = useState<'try' | 'no' | 'ok'>('try')
  const m = missions[Math.min(n, missions.length - 1)]!
  const last = n === missions.length - 1
  useEffect(() => setStatus(`Misi ${n + 1} dari ${missions.length}`), [n, missions.length, setStatus])
  return (
    <Bench board={board}>
      <section className="border border-line bg-surface p-[1em]" aria-label="Misi">
        <div className="flex items-start justify-between gap-[1em]"><p className="text-[1.15em] leading-snug"><b className="font-semibold">Misi {n + 1}.</b> {m.ask}</p>{state !== 'ok' && <Act onClick={() => setState(m.ok ? 'ok' : 'no')}>Periksa</Act>}</div>
        <p role="status" className={state === 'try' ? 'sr-only' : state === 'no' ? 'mt-[0.5em] text-error' : 'mt-[0.5em]'}>{state === 'ok' ? m.why : state === 'no' ? 'Belum tepat. Ubah nilainya, lalu periksa lagi.' : ''}</p>
        {state === 'ok' && <div className="mt-[0.6em]"><Act onClick={() => { if (last) finish({ summary: `${missions.length} misi selesai.`, review: missions.map((x) => ({ q: x.ask, a: x.why })) }); else { setN(n + 1); setState('try') } }}>{last ? 'Selesai' : 'Misi berikutnya'}</Act></div>}
      </section>
      {children}
    </Bench>
  )
}
export type LabProps = PlayProps
/** Colours for the things inside a lab picture. */
export const C = { ink: '#161616', grey: '#8d8d8d', soft: '#c6c6c6', pale: '#f4f4f4', blue: '#0f62fe', orange: '#ba4e00', green: '#198038', purple: '#8a3ffc', water: '#82cfff', wood: '#b08850', sun: '#f1c21b' }
export const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol + 1e-9
