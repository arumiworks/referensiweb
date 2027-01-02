import { describe, expect, it } from 'vitest'
import { readContent } from '../scripts/content.ts'
import { seeded } from '../shared/generators.ts'
import { MODE_ORDER, MODES, modesOf as modes, modesOf, orderModes } from '../shared/modes.ts'
import { asksOf, hitRadius, PROVINCES, provinceAt } from '../shared/peta-nusantara.ts'
import { locksOf } from '../web/play/engines/escape.tsx'
import { spotRound } from '../web/play/engines/spot.tsx'
import { countFrames, shiftText, sortFrames } from '../web/play/labs/code.tsx'
import { angleKind, apply, riemann } from '../web/play/labs/maths.tsx'
import { mixOf, temps, web } from '../web/play/labs/matter.tsx'
import { image, net, period, throwAt } from '../web/play/labs/motion.tsx'
import { stats } from '../web/play/labs/numbers.tsx'
import { phaseAt } from '../web/play/labs/space.tsx'
import { makeEq } from '../web/play/tools/balance.tsx'
import { moves } from '../web/play/tools/chain.tsx'
import { timeWords } from '../web/play/tools/clock.tsx'
import { playTurn, START } from '../web/play/tools/congklak.tsx'
import { GRAPHS, odd } from '../web/play/tools/one-stroke.tsx'
import { board, flow, opens } from '../web/play/tools/pipes.tsx'
import { expand, find, LEVELS } from '../web/play/tools/robot.tsx'
import { place } from '../web/play/tools/ships.tsx'
import { shuffled } from '../web/play/tools/slide.tsx'
import { FIGURES, laid } from '../web/play/tools/tangram.tsx'
import { crossword, markGuess, wordSearch, wordsOf } from '../web/play/words.ts'

const { ifps } = readContent()
describe('word games', () => {
  it('hides every word in the letter square', () => {
    for (const i of ifps.filter((x) => modesOf(x).includes('wordsearch'))) {
      const g = wordSearch(wordsOf(i).slice(0, 7), seeded(3))
      for (const p of g.placed) expect([...p.word].map((_, n) => g.letters[(p.y + p.dy * n) * g.size + p.x + p.dx * n]).join(''), i.id).toBe(p.word)
    }
  })
  it('builds crosswords where every crossing agrees', () => {
    for (const i of ifps.filter((x) => modesOf(x).includes('crossword'))) {
      const g = crossword(wordsOf(i), seeded(3)),
        m = new Map<string, string>()
      expect(g.placed.length, i.id).toBeGreaterThan(1)
      for (const p of g.placed)
        [...p.word].forEach((c, n) => {
          const k = `${p.x + p.dx * n},${p.y + p.dy * n}`
          expect(m.get(k) ?? c).toBe(c)
          m.set(k, c)
        })
    }
  })
  it('counts repeated letters once', () => {
    expect(markGuess('AABBB', 'CADAR')).toEqual([1, 2, 0, 0, 0])
    expect(markGuess('SAWAH', 'SAWAH')).toEqual([2, 2, 2, 2, 2])
  })
})
describe('board tools', () => {
  it('always gives pipes a solution that is not already solved', () => {
    for (let s = 1; s < 30; s++) {
      const g = board(3, seeded(s))
      expect(flow(g, 3).done).toBe(false)
      let ok = false
      const go = (k: number) => {
        if (ok) return
        if (k === 9) {
          ok = flow(g, 3).done
          return
        }
        for (let t = 0; t < 4 && !ok; t++) {
          g[k] = { ...g[k]!, turn: t }
          go(k + 1)
        }
      }
      go(0)
      expect(ok, `seed ${s}`).toBe(true)
    }
    expect(opens({ kind: 'L', turn: 1 })).toEqual([1, 2])
  })
  it('has a one-stroke path for every drawing', () => {
    for (const g of GRAPHS) {
      expect([0, 2]).toContain(odd(g).length)
      expect(new Set(g.e.map((e) => [...e].sort().join())).size).toBe(g.e.length)
      const solve = (v: number, used: Set<number>): boolean =>
        used.size === g.e.length || g.e.some(([a, b], i) => !used.has(i) && (a === v || b === v) && solve(a === v ? b : a, new Set([...used, i])))
      expect(g.p.some((_, v) => solve(v, new Set()))).toBe(true)
    }
  })
  it('lets the robot finish every level', () => {
    for (const l of LEVELS) {
      const need = l.join('').split('o').length - 1,
        s = find(l, 'S')
      const q = [{ ...s, got: '' }],
        seen = new Set<string>()
      let ok = false
      while (q.length && !ok) {
        const c = q.shift()!
        for (const [dx, dy] of [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
        ]) {
          const x = c.x + dx!,
            y = c.y + dy!,
            t = l[y]?.[x]
          if (!t || t === '#') continue
          const got = t === 'o' ? [...new Set([...c.got.split(';').filter(Boolean), `${x},${y}`])].sort().join(';') : c.got
          if (t === 'F') {
            if (got.split(';').filter(Boolean).length === need) ok = true
            continue
          }
          const k = `${x},${y}|${got}`
          if (!seen.has(k)) {
            seen.add(k)
            q.push({ x, y, got })
          }
        }
      }
      expect(ok, l.join('/')).toBe(true)
    }
  })
  it('repeats only the command before it', () => {
    expect(expand(['F', 'x2', 'L']).map((x) => x.c)).toEqual(['F', 'F', 'L'])
  })
  it('keeps all congklak seeds', () => {
    let b = START
    for (let k = 0; k < 60; k++) {
      const t = k % 2,
        i = b.findIndex((v, n) => v > 0 && (t ? n > 7 && n < 15 : n < 7))
      if (i < 0) break
      b = playTurn(b, i, t).b
      expect(b.reduce((x, y) => x + y)).toBe(98)
    }
  })
  it('makes balance equations with a whole answer', () => {
    for (let k = 0; k < 200; k++) {
      const e = makeEq(k % 5, seeded(k))
      expect(e.a * e.x + e.b).toBe(e.c * e.x + e.d)
    }
  })
  it('places three ships that do not touch', () => {
    for (let k = 0; k < 50; k++) {
      const s = place(seeded(k))
      expect(new Set(s.flat()).size).toBe(9)
      for (const c of s.flat()) for (const v of c.split(',')) expect(Math.abs(Number(v))).toBeLessThanOrEqual(5)
    }
  })
  it('lays every tangram figure with the seven pieces', () => {
    for (const f of FIGURES) {
      expect(f.solution, f.name).toHaveLength(7)
      expect(laid(f.outline, f.solution), f.name).toBe(true)
    }
    expect(laid(FIGURES[0]!.outline, FIGURES[0]!.solution.slice(0, 6))).toBe(false)
  })
  it('shuffles the sliding board by legal moves', () => {
    for (const s of [2, 3, 4]) {
      const t = shuffled(s, 41, seeded(s))
      expect([...t].sort((a, b) => a - b)).toEqual(Array.from({ length: s * s }, (_, i) => i))
      expect(t.every((v, i) => v === i)).toBe(false)
    }
  })
  it('reads the clock in Indonesian', () => {
    expect(timeWords(6, 30)).toBe('pukul setengah tujuh')
    expect(timeWords(0, 45)).toBe('pukul satu kurang seperempat')
    expect(timeWords(3, 0)).toBe('pukul tiga tepat')
  })
})
describe('lab models', () => {
  it('follows the physics', () => {
    expect(throwAt(20, 45).range).toBeCloseTo(40.8, 1)
    expect(throwAt(20, 30).range).toBeCloseTo(throwAt(20, 60).range, 6)
    expect(period(1, 9.8)).toBeCloseTo(2.007, 2)
    expect(net(30, 10, 5, 0)).toBe(20)
    expect(net(12, 0, 5, 0.4)).toBe(0)
    expect(net(0, 60, 5, 0.4)).toBe(-40)
    expect(image(30, 20)).toEqual({ v: 60, m: -2 })
    expect(image(30, -20).m).toBeCloseTo(0.4)
    expect(image(10, 20).v).toBe(-20)
    expect(temps(100)).toEqual({ R: 80, F: 212, K: 373 })
  })
  it('names moon phases', () => {
    expect([0, 3, 7, 15, 22, 27].map(phaseAt)).toEqual(['Bulan baru', 'Sabit muda', 'Perbani awal', 'Purnama', 'Perbani akhir', 'Sabit tua'])
  })
  it('does the maths', () => {
    expect(apply('putar', [1, 3], { dx: 0, dy: 0, axis: 'x', turn: 90, s: 1 })).toEqual([-3, 1])
    expect(angleKind(90)).toBe('siku-siku')
    expect(riemann((x) => x, 0, 4, 4, 0.5)).toBe(8)
    expect(stats([6, 7, 7, 8, 12])).toEqual({ mean: 8, median: 7, mode: [7], range: 6 })
    expect(stats([1, 2, 3]).mode).toEqual([])
  })
  it('mixes paint, codes text and sorts', () => {
    expect(mixOf(['b', 'k'])[1]).toBe('hijau')
    expect(mixOf(['m', 'k', 'b'])[1]).toBe('cokelat')
    expect(shiftText('BELAJAR', 5)).toBe('GJQFOFW')
    expect(shiftText(shiftText('GOTONG ROYONG', 7), -7)).toBe('GOTONG ROYONG')
    for (const h of ['gelembung', 'pilih', 'sisip'] as const)
      for (const d of [
        [5, 2, 8, 1, 6, 3, 7],
        [7, 6, 5, 4, 3, 2, 1],
        [1, 2, 4, 3, 5, 6, 7],
      ])
        expect(sortFrames(d, h).at(-1)!.xs).toEqual([...d].sort((a, b) => a - b))
  })
  it('keeps the sorting missions solvable by one method', () => {
    const swaps = (h: 'gelembung' | 'pilih' | 'sisip') => countFrames(sortFrames([7, 6, 5, 4, 3, 2, 1], h)).swap,
      cmp = (h: 'gelembung' | 'pilih' | 'sisip') => countFrames(sortFrames([1, 2, 4, 3, 5, 6, 7], h)).compare
    expect(swaps('pilih')).toBeLessThan(Math.min(swaps('gelembung'), swaps('sisip')))
    expect(cmp('sisip')).toBeLessThan(10)
    expect(cmp('gelembung')).toBeGreaterThanOrEqual(10)
    expect(cmp('pilih')).toBeGreaterThanOrEqual(10)
  })
  it('moves the food chain the right way', () => {
    const b = web(50, 50, 50, 50),
      f = web(50, 50, 0, 50),
      g = web(0, 50, 50, 50)
    expect(f[1]).toBeGreaterThan(b[1] + 4)
    expect(f[3]).toBeLessThan(b[3] - 4)
    expect(g[1]).toBeLessThan(b[1] - 4)
    expect(g[2]).toBeLessThan(b[2] - 4)
    expect(g[3]).toBeLessThan(b[3] - 4)
  })
})
describe('the new games', () => {
  it('lists every way to play once', () => {
    expect([...MODE_ORDER].sort()).toEqual((Object.keys(MODES) as (keyof typeof MODES)[]).sort())
    expect(new Set(MODE_ORDER).size).toBe(MODE_ORDER.length)
  })
  it('puts looking games first for the youngest classes', () => {
    expect(orderModes(['quiz', 'tool', 'cards', 'model'], [1, 2]).slice(0, 3)).toEqual(['model', 'cards', 'tool'])
  })
  it('builds a spot round with exactly one wrong card', () => {
    for (const i of ifps.filter((x) => modes(x).includes('spot'))) {
      const r = spotRound(i.terms, seeded(4))
      expect(
        r.cards.filter((c) => !c.ok),
        i.id,
      ).toHaveLength(1)
      expect(r.cards[r.wrong]!.meaning).not.toBe(i.terms.find((t) => t.term === r.cards[r.wrong]!.term)!.meaning)
    }
  })
  it('gives each lock to a team', () => {
    expect(locksOf(2)).toEqual([
      [0, 1],
      [2, 3],
    ])
    expect(locksOf(4)).toEqual([[0], [1], [2], [3]])
    expect(locksOf(3)).toEqual([[0], [1], [2], [3]])
  })
  it('only allows a factor or a multiple on the number chain', () => {
    expect(moves(null, [])).toEqual([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30])
    for (const n of moves(6, [6])) expect(6 % n === 0 || n % 6 === 0).toBe(true)
    const used: number[] = []
    let last: number | null = null
    while (moves(last, used).length) {
      const n: number = moves(last, used)[0]!
      used.push(n)
      last = n
    }
    expect(moves(last, used)).toEqual([])
  })
  it('places all 38 provinces, each with a path a finger can hit', () => {
    expect(PROVINCES).toHaveLength(38)
    expect(new Set(PROVINCES.map((p) => p.name)).size).toBe(38)
    for (const p of PROVINCES) {
      expect(p.d.startsWith('M'), p.name).toBe(true)
      expect(p.d.includes('Z'), p.name).toBe(true)
      expect(Number.isFinite(p.cx) && Number.isFinite(p.cy), p.name).toBe(true)
    }
    expect(
      PROVINCES.filter((p) => hitRadius(p) > 0)
        .map((p) => p.name)
        .sort(),
    ).toEqual(['Bali', 'Banten', 'DKI Jakarta', 'Daerah Istimewa Yogyakarta', 'Gorontalo', 'Nusa Tenggara Barat'].sort())
    const asks = asksOf(() => 0.3)
    expect(asks).toHaveLength(8)
    expect(asks.filter((p) => hitRadius(p) > 0)).toHaveLength(2)
    const banten = PROVINCES.find((p) => p.name === 'Banten')!
    const jakarta = PROVINCES.find((p) => p.name === 'DKI Jakarta')!
    expect(provinceAt(banten.cx, banten.cy, () => false)?.name).toBe('Banten')
    expect(provinceAt(jakarta.cx, jakarta.cy, () => false)?.name).toBe('DKI Jakarta')
  })
})
