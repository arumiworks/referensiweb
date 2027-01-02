import type { Rng } from '../../shared/generators.ts'
import type { Ifp } from '../../shared/ifp.ts'
import { wordOf } from '../../shared/modes.ts'
import { shuffle } from '../../shared/questions.ts'

export interface Word {
  word: string
  clue: string
}
export const wordsOf = (ifp: Pick<Ifp, 'terms'>): Word[] => [
  ...new Map(
    ifp.terms.flatMap((t) => {
      const w = wordOf(t.term)
      return w ? [[w, { word: w, clue: t.meaning }] as const] : []
    }),
  ).values(),
]
export const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']

export interface Placed extends Word {
  x: number
  y: number
  dx: number
  dy: number
}
/** Hides words in a square of letters. */
export function wordSearch(words: Word[], r: Rng = Math.random): { size: number; letters: string[]; placed: Placed[] } {
  const list = [...words].sort((a, b) => b.word.length - a.word.length)
  for (let size = Math.max(8, (list[0]?.word.length ?? 0) + 1); ; size++) {
    const grid: string[] = Array(size * size).fill('')
    const placed: Placed[] = []
    for (const w of list) {
      let ok = false
      for (let t = 0; t < 300 && !ok; t++) {
        const [dx, dy] = [
          [1, 0],
          [0, 1],
          [1, 1],
        ][Math.floor(r() * 3)] as [number, number]
        const n = w.word.length - 1
        const x = Math.floor(r() * (size - dx * n)),
          y = Math.floor(r() * (size - dy * n))
        if (
          [...w.word].every((c, i) => {
            const g = grid[(y + dy * i) * size + x + dx * i]!
            return !g || g === c
          })
        ) {
          ;[...w.word].forEach((c, i) => {
            grid[(y + dy * i) * size + x + dx * i] = c
          })
          placed.push({ ...w, x, y, dx, dy })
          ok = true
        }
      }
      if (!ok) break
    }
    if (placed.length === list.length) return { size, placed, letters: grid.map((c) => c || 'AEIOUKNRSTGMBDL'[Math.floor(r() * 15)]!) }
  }
}

/** Builds a small crossword. Every word after the first crosses one that is already there. */
export function crossword(words: Word[], r: Rng = Math.random, max = 7): { w: number; h: number; placed: Placed[] } {
  let best: Placed[] = []
  for (let attempt = 0; attempt < 40; attempt++) {
    const list = shuffle(words, r).sort((a, b) => b.word.length - a.word.length)
    const grid = new Map<string, string>()
    const placed: Placed[] = []
    const at = (x: number, y: number) => grid.get(`${x},${y}`)
    const put = (p: Placed) => {
      ;[...p.word].forEach((c, i) => grid.set(`${p.x + p.dx * i},${p.y + p.dy * i}`, c))
      placed.push(p)
    }
    const fits = (p: Placed) => {
      if (at(p.x - p.dx, p.y - p.dy) || at(p.x + p.dx * p.word.length, p.y + p.dy * p.word.length)) return false
      let cross = 0
      for (let i = 0; i < p.word.length; i++) {
        const x = p.x + p.dx * i,
          y = p.y + p.dy * i,
          g = at(x, y)
        if (g) {
          if (g !== p.word[i]) return false
          cross++
        } else if (at(x + p.dy, y + p.dx) || at(x - p.dy, y - p.dx)) return false
      }
      if (cross === 0) return false
      const xs = [...placed, p].flatMap((q) => [q.x, q.x + q.dx * (q.word.length - 1)]),
        ys = [...placed, p].flatMap((q) => [q.y, q.y + q.dy * (q.word.length - 1)])
      return Math.max(...xs) - Math.min(...xs) < 14 && Math.max(...ys) - Math.min(...ys) < 11
    }
    put({ ...list[0]!, x: 0, y: 0, dx: 1, dy: 0 })
    for (let pass = 0; pass < 2; pass++)
      for (const w of list) {
        if (placed.length >= max || placed.some((p) => p.word === w.word)) continue
        const options: Placed[] = []
        for (const [k, c] of grid) {
          const [gx, gy] = k.split(',').map(Number) as [number, number]
          ;[...w.word].forEach((l, i) => {
            if (l === c)
              for (const [dx, dy] of [
                [1, 0],
                [0, 1],
              ] as const) {
                const p = { ...w, x: gx - dx * i, y: gy - dy * i, dx, dy }
                if (fits(p)) options.push(p)
              }
          })
        }
        if (options.length) put(options[Math.floor(r() * options.length)]!)
      }
    if (placed.length > best.length) best = placed
    if (best.length >= Math.min(max, words.length)) break
  }
  const x0 = Math.min(...best.map((p) => p.x)),
    y0 = Math.min(...best.map((p) => p.y))
  const placed = best.map((p) => ({ ...p, x: p.x - x0, y: p.y - y0 })).sort((a, b) => a.y - b.y || a.x - b.x)
  return {
    placed,
    w: Math.max(...placed.map((p) => p.x + p.dx * (p.word.length - 1))) + 1,
    h: Math.max(...placed.map((p) => p.y + p.dy * (p.word.length - 1))) + 1,
  }
}

/** Marks a guess: 2 right place, 1 elsewhere in the word, 0 not in the word. Repeated letters are counted once each. */
export function markGuess(guess: string, word: string): (0 | 1 | 2)[] {
  const out: (0 | 1 | 2)[] = [...guess].map((c, i) => (c === word[i] ? 2 : 0))
  const left = [...word].filter((c, i) => guess[i] !== c)
  ;[...guess].forEach((c, i) => {
    if (out[i] === 2) return
    const k = left.indexOf(c)
    if (k >= 0) {
      out[i] = 1
      left.splice(k, 1)
    }
  })
  return out
}
