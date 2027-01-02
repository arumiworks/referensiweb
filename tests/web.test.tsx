import { existsSync } from 'node:fs'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { Component, Suspense } from 'react'
import { MemoryRouter } from 'react-router'
import { Vector3 } from 'three'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { readContent } from '../scripts/content.ts'
import { GENERATORS, seeded } from '../shared/generators.ts'
import { stillOf } from '../shared/media.ts'
import { MODEL_NAMES, MODELS } from '../shared/models.ts'
import type { Mode } from '../shared/modes.ts'
import { MODES, modesOf } from '../shared/modes.ts'
import { fixedQuestions } from '../shared/questions.ts'
import { STORE_KEY } from '../shared/teacher-questions.ts'
import { GamePicture } from '../web/components/game-picture.tsx'
import { LAB_ART } from '../web/components/lab-art.tsx'
import { MotionProvider } from '../web/lib/motion.tsx'
import { AnswerPad } from '../web/play/answer-pad.tsx'
import { QuestionFigure } from '../web/play/figure.tsx'
import { HOW } from '../web/play/how.ts'
import { BUILD } from '../web/play/models/index.ts'
import { OwnBoard } from '../web/play/own-board.tsx'
import { Press } from '../web/play/press.tsx'
import { ENGINES } from '../web/play/registry.tsx'
import { PlayShell } from '../web/play/shell.tsx'

const { ifps } = readContent()
beforeAll(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  )
  ;(SVGElement.prototype as any).getTotalLength = () => 100
  ;(SVGElement.prototype as any).getPointAtLength = () => ({ x: 0, y: 0 })
  ;(SVGElement.prototype as any).getBBox = () => ({ x: 0, y: 0, width: 1, height: 1 })
})
afterEach(cleanup)

let broken: Error | null = null
class Catch extends Component<{ children: ReactNode }> {
  static getDerivedStateFromError(e: Error) {
    broken = e
    return {}
  }
  override state = {}
  override render() {
    return broken ? null : this.props.children
  }
}
async function board(mode: Mode, id: string, teams: number) {
  broken = null
  const Engine = ENGINES[mode],
    ifp = ifps.find((i) => i.id === id)!
  let r!: ReturnType<typeof render>
  await act(async () => {
    r = render(
      <MemoryRouter>
        <MotionProvider>
          <Catch>
            <Suspense fallback="tunggu">
              <Engine ifp={ifp} teams={teams} setStatus={() => {}} finish={() => {}} />
            </Suspense>
          </Catch>
        </MotionProvider>
      </MemoryRouter>,
    )
  })
  await vi.waitFor(
    () => {
      if (broken) throw broken
      expect(r.container.textContent).not.toBe('tunggu')
    },
    { timeout: 5000 },
  )
  if (broken) throw broken
  return r
}
const cases = (Object.keys(MODES) as Mode[])
  .filter((m) => m !== 'lab' && m !== 'tool' && ifps.some((i) => modesOf(i).includes(m)))
  .flatMap((m) =>
    [MODES[m].teams[0], MODES[m].teams[1]].filter((t, i, a) => a.indexOf(t) === i).map((t) => [m, ifps.find((i) => modesOf(i).includes(m))!.id, t] as const),
  )
describe('ways to play', () => {
  it.each(cases)('%s opens with %s for %i teams', async (m, id, t) => {
    const r = await board(m, id, t)
    expect(r.container.querySelectorAll('button').length).toBeGreaterThan(0)
  })
  it('shows something for every game before its picture is delivered', () => {
    for (const i of ifps)
      for (const m of modesOf(i)) {
        const r = render(<GamePicture mode={m} ifp={i} />)
        expect(r.container.querySelector('svg, img'), `${i.id} ${m}`).toBeTruthy()
        cleanup()
      }
  })
  it('explains every way to play in three steps', () => {
    for (const m of Object.keys(MODES) as Mode[]) expect(HOW[m]).toHaveLength(3)
  })
})
describe('question pictures', () => {
  it.each(['count-10', 'length-informal', 'count-50', 'length-weight'])('%s has a name that does not give the answer away', (k) => {
    const r = seeded(2)
    for (let n = 0; n < 60; n++) {
      const m = GENERATORS[k]!.make(r)
      if (!m.figure) continue
      render(<QuestionFigure figure={m.figure} />)
      expect(screen.getByRole('img').getAttribute('aria-label')).not.toContain(m.a)
      cleanup()
    }
  })
})
describe('visuals', () => {
  it('opens a delivered clip and asks its question', async () => {
    const ifp = {
        ...ifps[0]!,
        media: [{ id: 'x', slot: 'clip' as const, url: '/x.mp4', poster: '/x.webp', alt: 'Biji tumbuh', ask: 'Mana yang tumbuh dulu?' }],
      },
      Engine = ENGINES.clip,
      done = vi.fn()
    expect(modesOf(ifp)).toContain('clip')
    await act(async () => {
      render(
        <MotionProvider>
          <Suspense fallback="tunggu">
            <Engine ifp={ifp} teams={1} setStatus={() => {}} finish={done} />
          </Suspense>
        </MotionProvider>,
      )
    })
    fireEvent.ended(await waitForVideo())
    expect(screen.getByText('Mana yang tumbuh dulu?')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Selesai membahas' }))
    expect(done).toHaveBeenCalled()
  })
  it('lets a class guess the parts of a model without WebGL', async () => {
    const ifp = ifps.find((i) => i.models)!,
      done = vi.fn(),
      Engine = ENGINES.model
    await act(async () => {
      render(
        <MotionProvider>
          <Suspense fallback="tunggu">
            <Engine ifp={ifp} teams={1} setStatus={() => {}} finish={done} />
          </Suspense>
        </MotionProvider>,
      )
    })
    expect((await screen.findByRole('group', { name: 'Bagian' }, { timeout: 5000 })).querySelectorAll('button').length).toBeGreaterThan(1)
  })
  it('has a still of every scene', () => {
    for (const n of MODEL_NAMES) expect(existsSync(`web/public${stillOf(n)}`), n).toBe(true)
  })
  it.each(MODEL_NAMES)('scene %s has a marker for every part and moves without errors', async (name) => {
    const b = BUILD[name](),
      v = new Vector3()
    b.update?.(1.7)
    b.group.updateMatrixWorld(true)
    for (const p of MODELS[name].parts) {
      expect(b.at[p.id], p.id).toBeTruthy()
      b.at[p.id]!.getWorldPosition(v)
      expect(v.toArray().every(Number.isFinite)).toBe(true)
    }
  })
})
const waitForVideo = () =>
  vi.waitFor(() => {
    const v = document.querySelector('video')
    if (!v) throw new Error('no video yet')
    return v
  })
describe('labs and tools', () => {
  it.each(ifps.filter((i) => i.lab).map((i) => [i.lab!, i.id] as const))('lab %s opens', async (name, id) => {
    await board('lab', id, 1)
    expect(LAB_ART[name]).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Periksa' }))
  })
  it.each(ifps.filter((i) => i.tool).map((i) => [i.tool!, i.id] as const))('tool %s opens', async (name, id) => {
    await board('tool', id, 1)
    expect(LAB_ART[name]).toBeTruthy()
  })
})
describe('play frame', () => {
  it('goes from the goal to a quiz question and shows the right answer', async () => {
    const ifp = ifps.find((i) => i.questions.length > 4)!
    await act(async () => {
      render(
        <MemoryRouter>
          <MotionProvider>
            <PlayShell ifp={ifp} mode="quiz" goal="Murid mampu mencoba." embedded={false} />
          </MotionProvider>
        </MemoryRouter>,
      )
    })
    expect(screen.getByText('Murid mampu mencoba.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Mulai' }))
    const pads = await screen.findByRole('group', { name: 'Pilihan jawaban' }, { timeout: 4000 })
    fireEvent.click(pads.querySelector('button')!)
    expect(await screen.findByText(/^Jawaban (yang )?tepat/)).toBeTruthy()
  })
  it('hides the exit when embedded', () => {
    render(
      <MemoryRouter>
        <MotionProvider>
          <PlayShell ifp={ifps[0]!} mode={modesOf(ifps[0]!)[0]!} embedded />
        </MotionProvider>
      </MemoryRouter>,
    )
    expect(screen.queryByRole('button', { name: 'Keluar' })).toBeNull()
  })
})
describe('teacher questions', () => {
  it('saves a typed question on this device and offers both games', () => {
    localStorage.removeItem(STORE_KEY)
    render(
      <MemoryRouter>
        <MotionProvider>
          <OwnBoard />
        </MotionProvider>
      </MemoryRouter>,
    )
    expect(screen.getByText('Belum ada soal. Tekan Tambah soal, lalu ketik soalnya.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Tambah soal' }))
    const type = (text: string) => {
      for (const c of text) fireEvent.click(screen.getByRole('button', { name: c === ' ' ? 'Spasi' : c }))
    }
    type('ibukota?')
    fireEvent.click(screen.getByRole('button', { name: 'Lanjut' }))
    type('jakarta')
    fireEvent.click(screen.getByRole('button', { name: 'Lanjut' }))
    type('bandung')
    fireEvent.click(screen.getByRole('button', { name: 'Simpan soal' }))
    fireEvent.click(screen.getByRole('button', { name: 'Tambah soal' }))
    type('2+2')
    fireEvent.click(screen.getByRole('button', { name: 'Lanjut' }))
    type('4')
    fireEvent.click(screen.getByRole('button', { name: 'Lanjut' }))
    type('5')
    fireEvent.click(screen.getByRole('button', { name: 'Simpan soal' }))
    expect(screen.getByRole('button', { name: 'Kuis kilat' })).toHaveProperty('disabled', false)
    expect(screen.getByRole('button', { name: 'Tarik tambang' })).toHaveProperty('disabled', false)
    expect(JSON.parse(localStorage.getItem(STORE_KEY)!).questions).toHaveLength(2)
  })
})

describe('touch', () => {
  const at = (pointerId: number, x = 0) => ({ pointerId, pointerType: 'touch', clientX: x, clientY: 0, button: 0 })
  it('counts two fingers on two boards at the same moment', async () => {
    const a = vi.fn(),
      b = vi.fn(),
      q = { q: '1 + 1', answer: '2', options: ['2', '3'] }
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      render(
        <>
          <AnswerPad question={q} onDone={a} />
          <AnswerPad question={{ ...q }} onDone={b} />
        </>,
      )
      const [left, right] = screen.getAllByRole('button', { name: /2/ }) as [HTMLElement, HTMLElement]
      // No click event here: a browser does not send one while another finger is down.
      fireEvent.pointerDown(left, at(1))
      fireEvent.pointerDown(right, at(2))
      fireEvent.pointerUp(right, at(2))
      fireEvent.pointerUp(left, at(1))
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000)
      })
      expect(a).toHaveBeenCalledExactlyOnceWith(true)
      expect(b).toHaveBeenCalledExactlyOnceWith(true)
    } finally {
      vi.useRealTimers()
    }
  })
  it('counts a tap once, a key press, and nothing when the finger slides away', () => {
    const done = vi.fn()
    render(<Press onPress={done}>Mulai</Press>)
    const b = screen.getByRole('button')
    fireEvent.pointerDown(b, at(1))
    fireEvent.pointerUp(b, at(1))
    fireEvent.click(b)
    expect(done).toHaveBeenCalledTimes(1)
    fireEvent.pointerDown(b, at(3))
    fireEvent.pointerUp(b, at(3, 500))
    expect(done).toHaveBeenCalledTimes(1)
    fireEvent.pointerDown(b, at(4))
    fireEvent.pointerCancel(b, at(4))
    fireEvent.pointerUp(b, at(4))
    expect(done).toHaveBeenCalledTimes(1)
  })
  it('works from a keyboard, which sends only a click', () => {
    const done = vi.fn()
    render(<Press onPress={done}>Mulai</Press>)
    fireEvent.click(screen.getByRole('button'))
    expect(done).toHaveBeenCalledOnce()
  })
})

const modules = import.meta.glob('../web/play/engines/*.tsx')
/** Plays whole games by pressing the buttons a class would press. */
describe('games reach the end', () => {
  beforeAll(async () => {
    await Promise.all(Object.values(modules).map((f) => f()))
  })
  const ifp = ifps.find(
    (i) => !i.generator && i.sequences.length && i.groups.length && ['memory', 'unscramble', 'sort', 'quiz'].every((m) => modesOf(i).includes(m as Mode)),
  )!
  const answers = new Set(fixedQuestions(ifp, Math.random).map((q) => `${q.q}|${q.answer}`))
  // Every picture question uses the same prompt, so the answer comes from the picture, not from the prompt.
  const pictured = new Map((ifp.media ?? []).flatMap((m) => (m.slot === 'term' && m.term ? [[m.url, m.term] as const] : [])))
  const isRight = (root: ParentNode, q: string | null, label: string | null | undefined) => {
    const term = pictured.get(root.querySelector('img')?.getAttribute('src') ?? '')
    return term ? label === term : answers.has(`${q}|${label}`)
  }
  const play = async (mode: Mode, teams: number, move: (root: HTMLElement) => void) => {
    const done = vi.fn(),
      Engine = ENGINES[mode]
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      let r!: ReturnType<typeof render>
      await act(async () => {
        r = render(
          <MemoryRouter>
            <MotionProvider>
              <Suspense fallback="tunggu">
                <Engine ifp={ifp} teams={teams} setStatus={() => {}} finish={done} />
              </Suspense>
            </MotionProvider>
          </MemoryRouter>,
        )
      })
      for (let k = 0; k < 20 && r.container.textContent === 'tunggu'; k++)
        await act(async () => {
          await vi.advanceTimersByTimeAsync(20)
        })
      for (let k = 0; k < 400 && !done.mock.calls.length; k++) {
        act(() => move(r.container))
        await act(async () => {
          await vi.advanceTimersByTimeAsync(3000)
        })
      }
      expect(done, mode).toHaveBeenCalledOnce()
      return done.mock.calls[0]![0] as { winners?: number[]; summary: string }
    } finally {
      vi.useRealTimers()
    }
  }
  const btn = (root: Element) => [...root.querySelectorAll('button')].filter((b) => !b.disabled)
  const answer = (root: HTMLElement, only?: number) => {
    ;[...root.querySelectorAll('[aria-label="Pilihan jawaban"]')].forEach((g, i) => {
      if (only !== undefined && i !== only) return
      const ask = g.previousElementSibling!
      const q = ask.querySelector('.t-question')!.textContent
      btn(g)
        .find((b) => isRight(ask, q, b.querySelector('span.min-w-0')!.textContent))
        ?.click()
    })
  }
  it('quiz counts every right answer', async () => {
    expect((await play('quiz', 1, answer)).summary).toBe('10 dari 10 jawaban tepat.')
  })
  it.each([
    ['tug', 0],
    ['race', 1],
    ['climb', 1],
  ] as const)('%s is won by the team that answers', async (m, t) => {
    expect((await play(m, 2, (r) => answer(r, t))).winners).toEqual([t])
  })
  it('ladder reaches the top', async () => {
    expect((await play('ladder', 1, answer)).summary).toContain('teratas')
  })
  it('snakes, boxes and the grid end with a winner', async () => {
    const turn = (label: string) => (r: HTMLElement) => {
      if (r.querySelector('[aria-label="Pilihan jawaban"]')) return answer(r)
      const roll = btn(r).find((b) => b.textContent === 'Lempar dadu')
      if (roll) return roll.click()
      btn(r.querySelector(`[aria-label="${label}"]`) ?? r)[0]?.click()
    }
    expect((await play('snakes', 2, turn('-'))).winners).toHaveLength(1)
    expect((await play('boxes', 3, turn('Kotak'))).winners!.length).toBeGreaterThan(0)
    expect((await play('grid', 2, turn('Papan tiga kali tiga'))).winners!.length).toBeGreaterThan(0)
  })
  it('balloon pops the right answer', async () => {
    expect(
      (
        await play('balloon', 1, (r) => {
          const q = r.querySelector('.t-question')!.textContent
          btn(r)
            .find((b) => isRight(r, q, b.getAttribute('aria-label')))
            ?.click()
        })
      ).summary,
    ).toContain('10 dari 10')
  })
  it('matching, sorting and ordering finish without a slip', async () => {
    expect(
      (
        await play('match', 1, (r) => {
          const left = btn(r.querySelector('[aria-label="Istilah"]')!)[0]!
          left.click()
          const m = ifp.terms.find((t) => t.term === left.textContent)!.meaning
          act(() => {})
          setTimeout(
            () =>
              btn(r.querySelector('[aria-label="Arti"]')!)
                .find((b) => b.textContent === m)
                ?.click(),
            100,
          )
        })
      ).summary,
    ).toMatch(/^(\d+) dari \1 /)
    expect(
      (
        await play('order', 1, (r) => {
          const title = r.querySelector('h2')!.textContent,
            s = ifp.sequences.find((x) => x.title === title)!
          const placed = r.querySelectorAll('ol li.bg-correct').length
          btn(r)
            .find((b) => b.textContent === s.steps[placed])
            ?.click()
        })
      ).summary,
    ).toContain('tanpa perbaikan')
  })
  it('letters fall into place with hints', async () => {
    expect(
      (
        await play('unscramble', 1, (r) =>
          btn(r)
            .find((b) => b.textContent === 'Beri satu huruf')
            ?.click(),
        )
      ).summary,
    ).toContain('0 dari')
  })
  it('memory finds every pair', async () => {
    const of = new Map(
        ifp.terms.flatMap((t) => [
          [t.term, t.term],
          [t.meaning, t.term],
        ]),
      ),
      seen = new Map<number, string>()
    const r = await play('memory', 2, (root) => {
      const all = [...root.querySelectorAll('[aria-label="Kartu ingatan"] button')] as HTMLButtonElement[]
      all.forEach((b, i) => {
        if (b.disabled) seen.set(i, of.get(b.getAttribute('aria-label')!)!)
      })
      const free = all.map((_, i) => i).filter((i) => !all[i]!.disabled),
        mate = (i: number) => free.find((j) => j !== i && seen.get(j) === seen.get(i))
      const open = all.findIndex((b, i) => b.disabled && !all.some((c, j) => j !== i && c.disabled && seen.get(j) === seen.get(i)))
      const next = open >= 0 ? mate(open) : free.find((i) => seen.has(i) && mate(i) !== undefined)
      all[next ?? free.find((i) => !seen.has(i)) ?? free[0]!]?.click()
    })
    expect(r.winners!.length).toBeGreaterThan(0)
  })
})
