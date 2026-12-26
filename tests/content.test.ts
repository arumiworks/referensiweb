import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { schemaText } from '../scripts/build-schema.ts'
import { readContent } from '../scripts/content.ts'
import { GENERATORS, seeded } from '../shared/generators.ts'
import { modesOf } from '../shared/modes.ts'
import { previewOf } from '../shared/preview.ts'
import { questionMaker } from '../shared/questions.ts'

const c = readContent()
describe('content', () => {
  it('has no errors', () => { expect(c.errors).toEqual([]) })
  it('has a fresh schema file', () => { expect(readFileSync('content/schema.json', 'utf8')).toBe(schemaText()) })
  it('is never marked reviewed without a name', () => { for (const i of c.ifps) if (i.status === 'reviewed') expect(i.reviewer).toBeTruthy() })
  it('gives every IFP a way to play and a preview', () => { for (const i of c.ifps) { expect(modesOf(i).length, i.id).toBeGreaterThan(0); expect(previewOf(i), i.id).toBeTruthy() } })
  it('always offers the right answer exactly once', () => {
    for (const i of c.ifps.filter((x) => modesOf(x).includes('quiz'))) { const next = questionMaker(i, seeded(5)); for (let k = 0; k < 40; k++) { const q = next(); expect(q.options.filter((o) => o === q.answer), `${i.id}: ${q.q}`).toHaveLength(1); expect(new Set(q.options).size).toBe(q.options.length) } }
  })
})
describe('generators', () => { it.each(Object.keys(GENERATORS))('%s makes sound questions', (k) => { const r = seeded(9); for (let n = 0; n < 400; n++) { const m = GENERATORS[k]!.make(r); expect(m.wrong.length).toBeGreaterThan(0); expect(m.wrong).not.toContain(m.a); expect(`${m.q}${m.a}${m.wrong}`).not.toMatch(/NaN|undefined|Infinity/) } }) })
