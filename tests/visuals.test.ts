import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { readContent } from '../scripts/content.ts'
import { install } from '../scripts/visuals-install.ts'
import { briefOf, checkDeliveries, checkInbox, indexOf, promptOf, readTasks } from '../scripts/visuals.ts'
import { bandOf } from '../shared/age.ts'
import { fixedQuestions } from '../shared/questions.ts'

const { ifps } = readContent(), { tasks, errors } = readTasks(ifps)
describe('visuals', () => {
  it('has valid tasks and deliveries', async () => { expect(errors).toEqual([]); expect(await checkDeliveries(tasks)).toEqual([]) })
  it('keeps the index and the briefs current', () => {
    expect(readFileSync('visuals/INDEX.md', 'utf8')).toBe(indexOf(tasks, ifps))
    expect(readdirSync('visuals/briefs').sort()).toEqual(tasks.map((t) => `${t.id}.md`).sort())
    for (const t of tasks) expect(readFileSync(`visuals/briefs/${t.id}.md`, 'utf8'), `${t.id}, run pnpm visuals:index`).toBe(briefOf(t, ifps))
  })
  it('writes complete prompts', () => { for (const t of tasks) for (const part of ['SCENE', 'MUST BE TRUE', 'LOOK', 'AVOID', 'OUTPUT']) expect(promptOf(t, ifps)).toContain(part) })
  it('picks an age band', () => { expect(bandOf([1])).toBe('early'); expect(bandOf([4])).toBe('middle'); expect(bandOf([7, 8])).toBe('teen') })
  it('never gives the answer away in a picture question', () => {
    const base = ifps.find((i) => i.terms.length > 4)!, term = base.terms[0]!.term
    const q = fixedQuestions({ ...base, media: [{ id: 'x', slot: 'term', term, url: '/x.webp', alt: 'gambar' }] }, () => 0.5).filter((x) => x.figure?.kind === 'image')
    expect(q).toHaveLength(1); expect(q[0]!.q.toLowerCase()).not.toContain(term.toLowerCase())
  })
})

describe('installing a visual', () => {
  const cover = tasks.find((t) => t.slot === 'cover')!
  const notes = { tool: 'test', made: '2026-12-31', licence: 'CC0-1.0', checked: ['Everything'] }
  /** A result as an image tool would leave it: any name, any size. */
  async function raw(width: number, height: number, n: object = notes) {
    const root = mkdtempSync(join(tmpdir(), 'visuals-')), inbox = join(root, 'inbox'), out = join(root, 'out'), from = join(inbox, cover.id)
    mkdirSync(from, { recursive: true }); mkdirSync(out)
    await sharp({ create: { width, height, channels: 3, background: '#cfe8ff' } }).png().toFile(join(from, 'Image 1 (final).png'))
    writeFileSync(join(from, 'notes.json'), JSON.stringify(n))
    return { inbox, out, raw: join(root, 'raw') }
  }
  it('cuts a picture to the asked shape, empties the inbox and leaves a valid delivery', async () => {
    const at = await raw(1536, 1024)
    expect(checkInbox(tasks, at.inbox)).toHaveLength(1)
    await install(cover, at)
    const m = await sharp(join(at.out, cover.id, 'image.webp')).metadata()
    expect([m.format, m.width, m.height]).toEqual(['webp', 1365, 1024])
    expect(await checkDeliveries(tasks, at.out)).toEqual([]); expect(checkInbox(tasks, at.inbox)).toEqual([])
    await install(cover, { ...at, focus: 'top' }); expect(await checkDeliveries(tasks, at.out)).toEqual([])
  })
  it.each([['the wrong shape', 1024, 1024, notes, /lose 25 percent/], ['too small', 900, 600, notes, /only 800 pixels wide/], ['example notes', 1600, 1200, { ...notes, tool: '<tool and model>' }, /example text/]] as const)('refuses %s and leaves the inbox as it was', async (_, w, h, n, why) => {
    const at = await raw(w, h, n)
    await expect(install(cover, at)).rejects.toThrow(why)
    expect(existsSync(join(at.inbox, cover.id, 'notes.json'))).toBe(true); expect(readdirSync(at.out)).toEqual([])
  })
  it('replaces a delivered picture only when told to', async () => {
    const at = await raw(1600, 1200), again = await raw(1600, 1200)
    await install(cover, at)
    await expect(install(cover, { ...again, out: at.out })).rejects.toThrow(/already delivered/)
    await install(cover, { ...again, out: at.out, replace: true }); expect(existsSync(join(again.inbox, cover.id))).toBe(false)
  })
})
