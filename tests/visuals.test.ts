import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readContent } from '../scripts/content.ts'
import { checkDeliveries, indexOf, promptOf, readTasks } from '../scripts/visuals.ts'
import { bandOf } from '../shared/age.ts'
import { fixedQuestions } from '../shared/questions.ts'

const { ifps } = readContent(), { tasks, errors } = readTasks(ifps)
describe('visuals', () => {
  it('has valid tasks and deliveries', async () => { expect(errors).toEqual([]); expect(await checkDeliveries(tasks)).toEqual([]) })
  it('keeps the index current', () => expect(readFileSync('visuals/INDEX.md', 'utf8')).toBe(indexOf(tasks, ifps)))
  it('writes complete prompts', () => { for (const t of tasks) for (const part of ['SCENE', 'MUST BE TRUE', 'LOOK', 'AVOID', 'OUTPUT']) expect(promptOf(t, ifps)).toContain(part) })
  it('picks an age band', () => { expect(bandOf([1])).toBe('early'); expect(bandOf([4])).toBe('middle'); expect(bandOf([7, 8])).toBe('teen') })
  it('never gives the answer away in a picture question', () => {
    const base = ifps.find((i) => i.terms.length > 4)!, term = base.terms[0]!.term
    const q = fixedQuestions({ ...base, media: [{ id: 'x', slot: 'term', term, url: '/x.webp', alt: 'gambar' }] }, () => 0.5).filter((x) => x.figure?.kind === 'image')
    expect(q).toHaveLength(1); expect(q[0]!.q.toLowerCase()).not.toContain(term.toLowerCase())
  })
})
