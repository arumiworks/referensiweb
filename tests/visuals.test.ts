import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { readContent } from '../scripts/content.ts'
import { briefOf, checkDeliveries, checkInbox, indexOf, promptOf, readTasks } from '../scripts/visuals.ts'
import { install } from '../scripts/visuals-install.ts'
import { bandOf } from '../shared/age.ts'
import { GAME_KEYS, gameKeyOf, MODES } from '../shared/modes.ts'
import { fixedQuestions } from '../shared/questions.ts'

const { ifps } = readContent(),
  { tasks, errors } = readTasks(ifps)
describe('visuals', () => {
  it('has valid tasks and deliveries', async () => {
    expect(errors).toEqual([])
    expect(await checkDeliveries(tasks)).toEqual([])
  })
  it('keeps the index and the briefs current', () => {
    expect(readFileSync('visuals/INDEX.md', 'utf8')).toBe(indexOf(tasks, ifps))
    expect(readdirSync('visuals/briefs').sort()).toEqual(tasks.map((t) => `${t.id}.md`).sort())
    for (const t of tasks) expect(readFileSync(`visuals/briefs/${t.id}.md`, 'utf8'), `${t.id}, run pnpm visuals:index`).toBe(briefOf(t, ifps))
  })
  it('writes complete prompts', () => {
    for (const t of tasks) for (const part of ['SCENE', 'MUST BE TRUE', 'LOOK', 'AVOID', 'OUTPUT']) expect(promptOf(t, ifps)).toContain(part)
  })
  it('asks for a picture of every game and for nothing else', () => {
    expect(
      tasks
        .filter((t) => t.slot === 'game')
        .map((t) => t.id)
        .sort(),
    ).toEqual(GAME_KEYS.map((k) => `game-${k}`).sort())
    for (const i of ifps)
      for (const m of Object.keys(MODES) as (keyof typeof MODES)[])
        if ((m !== 'lab' || i.lab) && (m !== 'tool' || i.tool)) expect(GAME_KEYS).toContain(gameKeyOf(m, i))
  })
  it('never mixes the two looks in one prompt', () => {
    for (const t of tasks) {
      const p = promptOf(t, ifps),
        paper = t.slot === 'game' || t.slot === 'cover' || t.look === 'paper'
      expect(p.includes('Cut-paper collage'), t.id).toBe(paper)
      expect(p.includes('Semi-realistic 3D:'), t.id).toBe(!paper)
    }
  })
  it('picks an age band', () => {
    expect(bandOf([1])).toBe('early')
    expect(bandOf([4])).toBe('middle')
    expect(bandOf([7, 8])).toBe('teen')
  })
  it('never gives the answer away in a picture question', () => {
    const base = ifps.find((i) => i.terms.length > 4)!,
      term = base.terms[0]!.term
    const q = fixedQuestions({ ...base, media: [{ id: 'x', slot: 'term', term, url: '/x.webp', alt: 'gambar' }] }, () => 0.5).filter(
      (x) => x.figure?.kind === 'image',
    )
    expect(q).toHaveLength(1)
    expect(q[0]!.q.toLowerCase()).not.toContain(term.toLowerCase())
  })
})

describe('installing a visual', () => {
  // The task itself may ask for a new picture, the tests below decide that on their own.
  const cover = { ...tasks.find((t) => t.slot === 'cover')!, redo: undefined }
  const notes = { tool: 'test', made: '2026-12-31', licence: 'CC0-1.0', checked: ['Everything'] }
  /** A result as an image tool would leave it: any name, any size. */
  async function raw(width: number, height: number, n: object = notes) {
    const root = mkdtempSync(join(tmpdir(), 'visuals-')),
      inbox = join(root, 'inbox'),
      out = join(root, 'out'),
      from = join(inbox, cover.id)
    mkdirSync(from, { recursive: true })
    mkdirSync(out)
    await sharp({ create: { width, height, channels: 3, background: '#cfe8ff' } })
      .png()
      .toFile(join(from, 'Image 1 (final).png'))
    writeFileSync(join(from, 'notes.json'), JSON.stringify(n))
    return { inbox, out, raw: join(root, 'raw') }
  }
  it('cuts a picture to the asked shape, empties the inbox and leaves a valid delivery', async () => {
    const at = await raw(1536, 1024)
    expect(checkInbox(tasks, at.inbox)).toHaveLength(1)
    await install(cover, at)
    const m = await sharp(join(at.out, cover.id, 'image.webp')).metadata()
    expect([m.format, m.width, m.height]).toEqual(['webp', 1365, 1024])
    expect(await checkDeliveries(tasks, at.out)).toEqual([])
    expect(checkInbox(tasks, at.inbox)).toEqual([])
    await install(cover, { ...at, focus: 'top' })
    expect(await checkDeliveries(tasks, at.out)).toEqual([])
  })
  it.each([
    ['the wrong shape', 1024, 1024, notes, /lose 25 percent/],
    ['too small', 900, 600, notes, /only 800 pixels wide/],
    ['example notes', 1600, 1200, { ...notes, tool: '<tool and model>' }, /example text/],
  ] as const)('refuses %s and leaves the inbox as it was', async (_, w, h, n, why) => {
    const at = await raw(w, h, n)
    await expect(install(cover, at)).rejects.toThrow(why)
    expect(existsSync(join(at.inbox, cover.id, 'notes.json'))).toBe(true)
    expect(readdirSync(at.out)).toEqual([])
  })
  it('replaces a delivered picture only when told to', async () => {
    const at = await raw(1600, 1200),
      again = await raw(1600, 1200)
    await install(cover, at)
    await expect(install(cover, { ...again, out: at.out })).rejects.toThrow(/already delivered/)
    await install(cover, { ...again, out: at.out, replace: true })
    expect(existsSync(join(again.inbox, cover.id))).toBe(false)
  })
  it('replaces a picture that the owner wanted again without a flag', async () => {
    const at = await raw(1600, 1200),
      again = await raw(1600, 1200)
    await install(cover, at)
    await install({ ...cover, redo: true }, { ...again, out: at.out })
    expect(await checkDeliveries(tasks, at.out)).toEqual([])
  })
})

describe('installing a model', () => {
  const task = tasks.find((t) => t.kind === 'model')!
  /** The smallest GLB with one triangle for each part. `extra` is merged into its JSON. */
  async function glb(extra: object = {}, texture?: number) {
    const png = texture
        ? await sharp({ create: { width: texture, height: 8, channels: 3, background: '#c9a25a' } })
            .png()
            .toBuffer()
        : Buffer.alloc(0),
      points = Buffer.alloc(36)
    const bin = Buffer.concat([points, png, Buffer.alloc((4 - (png.length % 4)) % 4)])
    const json = Buffer.from(
      JSON.stringify({
        asset: { version: '2.0' },
        buffers: [{ byteLength: bin.length }],
        bufferViews: [{ buffer: 0, byteLength: 36 }, ...(texture ? [{ buffer: 0, byteOffset: 36, byteLength: png.length }] : [])],
        accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [0, 0, 0] }],
        meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
        nodes: task.parts!.map((p) => ({ name: p.id, mesh: 0 })),
        ...(texture ? { images: [{ bufferView: 1, mimeType: 'image/png' }] } : {}),
        ...extra,
      }),
    )
    const text = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, ' ')]),
      u32 = (n: number) => {
        const b = Buffer.alloc(4)
        b.writeUInt32LE(n)
        return b
      }
    return Buffer.concat([
      Buffer.from('glTF'),
      u32(2),
      u32(28 + text.length + bin.length),
      u32(text.length),
      Buffer.from('JSON'),
      text,
      u32(bin.length),
      Buffer.from('BIN\0'),
      bin,
    ])
  }
  async function raw(file: Buffer, still = true) {
    const root = mkdtempSync(join(tmpdir(), 'visuals-')),
      inbox = join(root, 'inbox'),
      out = join(root, 'out'),
      from = join(inbox, task.id)
    mkdirSync(from, { recursive: true })
    mkdirSync(out)
    writeFileSync(join(from, 'export.glb'), file)
    if (still)
      await sharp({ create: { width: 1600, height: 1200, channels: 3, background: '#e8eef7' } })
        .png()
        .toFile(join(from, 'render.png'))
    writeFileSync(
      join(from, 'notes.json'),
      JSON.stringify({
        tool: 'test',
        made: '2027-01-02',
        licence: 'CC0-1.0',
        checked: ['Everything'],
        parts: Object.fromEntries(task.parts!.map((p) => [p.id, [0, 0, 0]])),
      }),
    )
    return { inbox, out, raw: join(root, 'raw') }
  }
  it('takes a model with its still and its parts', async () => {
    const at = await raw(await glb({}, 1024))
    await install(task, at)
    expect(readdirSync(join(at.out, task.id)).sort()).toEqual(['model.glb', 'notes.json', 'poster.webp'])
    expect(await checkDeliveries(tasks, at.out)).toEqual([])
  })
  it('refuses what a panel cannot carry', async () => {
    await expect(install(task, await raw(await glb(), false))).rejects.toThrow(/still picture/)
    await expect(install(task, await raw(await glb({}, 2048)))).rejects.toThrow(/texture of 2048/)
    await expect(install(task, await raw(await glb({ extensionsRequired: ['KHR_draco_mesh_compression'] })))).rejects.toThrow(/does not load/)
    await expect(install(task, await raw(await glb({ animations: [{}] })))).rejects.toThrow(/animation/)
    await expect(install(task, await raw(await glb({ nodes: [{ name: 'other', mesh: 0 }] })))).rejects.toThrow(/no mesh or group named/)
  })
})
