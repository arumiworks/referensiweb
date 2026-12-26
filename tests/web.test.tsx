import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Component, Suspense } from 'react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { readContent } from '../scripts/content.ts'
import { MODES, modesOf } from '../shared/modes.ts'
import type { Mode } from '../shared/modes.ts'
import { LAB_ART } from '../web/components/lab-art.tsx'
import { MotionProvider } from '../web/lib/motion.tsx'
import { HOW } from '../web/play/how.ts'
import { ENGINES } from '../web/play/registry.tsx'
import { PlayShell } from '../web/play/shell.tsx'

const { ifps } = readContent()
beforeAll(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} unobserve() {} })
  ;(SVGElement.prototype as any).getTotalLength = () => 100; (SVGElement.prototype as any).getPointAtLength = () => ({ x: 0, y: 0 }); (SVGElement.prototype as any).getBBox = () => ({ x: 0, y: 0, width: 1, height: 1 })
})
afterEach(cleanup)

let broken: Error | null = null
class Catch extends Component<{ children: ReactNode }> { static getDerivedStateFromError(e: Error) { broken = e; return {} } override state = {}; override render() { return broken ? null : this.props.children } }
async function board(mode: Mode, id: string, teams: number) {
  broken = null
  const Engine = ENGINES[mode], ifp = ifps.find((i) => i.id === id)!
  let r!: ReturnType<typeof render>
  await act(async () => { r = render(<MemoryRouter><MotionProvider><Catch><Suspense fallback="tunggu"><Engine ifp={ifp} teams={teams} setStatus={() => {}} finish={() => {}} /></Suspense></Catch></MotionProvider></MemoryRouter>) })
  await vi.waitFor(() => { if (broken) throw broken; expect(r.container.textContent).not.toBe('tunggu') }, { timeout: 5000 })
  if (broken) throw broken
  return r
}
const cases = (Object.keys(MODES) as Mode[]).filter((m) => m !== 'lab' && m !== 'tool').flatMap((m) => [MODES[m].teams[0], MODES[m].teams[1]].filter((t, i, a) => a.indexOf(t) === i).map((t) => [m, ifps.find((i) => modesOf(i).includes(m))!.id, t] as const))
describe('ways to play', () => {
  it.each(cases)('%s opens with %s for %i teams', async (m, id, t) => { const r = await board(m, id, t); expect(r.container.querySelectorAll('button').length).toBeGreaterThan(0) })
  it('explains every way to play in three steps', () => { for (const m of Object.keys(MODES) as Mode[]) expect(HOW[m]).toHaveLength(3) })
})
describe('labs and tools', () => {
  it.each(ifps.filter((i) => i.lab).map((i) => [i.lab!, i.id] as const))('lab %s opens', async (name, id) => { await board('lab', id, 1); expect(LAB_ART[name]).toBeTruthy(); fireEvent.click(screen.getByRole('button', { name: 'Periksa' })) })
  it.each(ifps.filter((i) => i.tool).map((i) => [i.tool!, i.id] as const))('tool %s opens', async (name, id) => { await board('tool', id, 1); expect(LAB_ART[name]).toBeTruthy() })
})
describe('play frame', () => {
  it('goes from the goal to a quiz question and shows the right answer', async () => {
    const ifp = ifps.find((i) => i.questions.length > 4)!
    await act(async () => { render(<MemoryRouter><MotionProvider><PlayShell ifp={ifp} mode="quiz" goal="Murid mampu mencoba." embedded={false} /></MotionProvider></MemoryRouter>) })
    expect(screen.getByText('Murid mampu mencoba.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Mulai' }))
    const pads = await screen.findByRole('group', { name: 'Pilihan jawaban' }, { timeout: 4000 })
    fireEvent.click(pads.querySelector('button')!)
    expect(await screen.findByText(/^Jawaban (yang )?tepat/)).toBeTruthy()
  })
  it('hides the exit when embedded', () => { render(<MemoryRouter><MotionProvider><PlayShell ifp={ifps[0]!} mode={modesOf(ifps[0]!)[0]!} embedded /></MotionProvider></MemoryRouter>); expect(screen.queryByRole('button', { name: 'Keluar' })).toBeNull() })
})
