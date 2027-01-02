import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { schemaText } from '../scripts/build-schema.ts'
import { readContent } from '../scripts/content.ts'
import { COUNT_THINGS, GENERATORS, seeded, terbilang } from '../shared/generators.ts'
import { modesOf } from '../shared/modes.ts'
import { previewOf } from '../shared/preview.ts'
import { questionMaker } from '../shared/questions.ts'

const c = readContent()
describe('content', () => {
  it('has no errors', () => {
    expect(c.errors).toEqual([])
  })
  it('has a fresh schema file', () => {
    expect(readFileSync('content/schema.json', 'utf8')).toBe(schemaText())
  })
  it('is never marked reviewed without a name', () => {
    for (const i of c.ifps) if (i.status === 'reviewed') expect(i.reviewer).toBeTruthy()
  })
  it('gives every IFP a way to play and a preview', () => {
    for (const i of c.ifps) {
      expect(modesOf(i).length, i.id).toBeGreaterThan(0)
      const p = previewOf(i)
      expect(p.kind === 'image' || (p.kind === 'words' && p.words.length === 3), i.id).toBe(true)
    }
  })
  it('always offers the right answer exactly once', () => {
    for (const i of c.ifps.filter((x) => modesOf(x).includes('quiz'))) {
      const next = questionMaker(i, seeded(5))
      for (let k = 0; k < 40; k++) {
        const q = next()
        expect(
          q.options.filter((o) => o === q.answer),
          `${i.id}: ${q.q}`,
        ).toHaveLength(1)
        expect(new Set(q.options).size).toBe(q.options.length)
      }
    }
  })
})
describe('generators', () => {
  it.each(Object.keys(GENERATORS))('%s makes sound questions', (k) => {
    const r = seeded(9)
    for (let n = 0; n < 400; n++) {
      const m = GENERATORS[k]!.make(r)
      expect(m.wrong.length).toBeGreaterThan(0)
      expect(m.wrong).not.toContain(m.a)
      expect(`${m.q}${m.a}${m.wrong}`).not.toMatch(/NaN|undefined|Infinity/)
    }
  })
  it('draws as many counting pictures as the right answer', () => {
    const r = seeded(6)
    for (let n = 0; n < 200; n++) {
      const m = GENERATORS['count-10']!.make(r)
      expect(m.figure?.kind).toBe('count')
      if (m.figure?.kind !== 'count') continue
      expect(m.figure.n).toBe(Number(m.a))
      expect(COUNT_THINGS).toContain(m.figure.thing)
    }
  })
})
describe('measuring and large numbers', () => {
  it('reads numbers aloud the Indonesian way', () => {
    const said: [number, string][] = [
      [11, 'sebelas'],
      [15, 'lima belas'],
      [100, 'seratus'],
      [1000, 'seribu'],
      [11000, 'sebelas ribu'],
      [100000, 'seratus ribu'],
      [405060, 'empat ratus lima ribu enam puluh'],
      [1000000, 'satu juta'],
    ]
    for (const [n, s] of said) expect(terbilang(n)).toBe(s)
  })
  it('draws exactly what the right answer says', () => {
    const r = seeded(4),
      first = (s: string) => Number(s.replace(/\./g, '').match(/\d+/)?.[0]),
      seen = new Set<string>()
    for (const k of ['length-informal', 'count-50', 'length-weight'])
      for (let n = 0; n < 600; n++) {
        const m = GENERATORS[k]!.make(r),
          f = m.figure
        if (!f) continue
        seen.add(f.kind)
        if (f.kind === 'span') expect(first(m.a)).toBe(f.n)
        if (f.kind === 'tens') expect(first(m.a)).toBe(f.tens * 10 + f.ones)
        if (f.kind === 'ruler') {
          expect(first(m.a)).toBe(f.to - f.from)
          expect(f.to).toBeLessThanOrEqual(12)
        }
        if (f.kind === 'scale') expect(first(m.a)).toBe(f.grams)
        if (f.kind === 'marbles') expect(Math.abs(first(m.a) - f.n)).toBeLessThanOrEqual(2)
        if (f.kind === 'ribbons') {
          const at = 'ABC'.indexOf(m.a.at(-1)!)
          expect(f.lengths[at]).toBe(m.q.includes('panjang') ? Math.max(...f.lengths) : Math.min(...f.lengths))
        }
      }
    expect([...seen].sort()).toEqual(['marbles', 'ribbons', 'ruler', 'scale', 'span', 'tens'])
  })
})
