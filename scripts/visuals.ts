/** Pictures, clips and 3D models made by other agents: checks them, writes the prompts, and puts them in the build. See visuals/README.md. */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { bandOf } from '../shared/age.ts'
import type { Ifp } from '../shared/ifp.ts'
import type { Media } from '../shared/media.ts'

const ROOT = 'visuals', OUT = join(ROOT, 'out'), MEDIA = 'web/public/media', MB = 1024 * 1024
const text = z.string().trim().min(1), point = z.tuple([z.number(), z.number(), z.number()])
const TaskSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/), kind: z.enum(['image', 'video', 'model']), slot: z.enum(['reference', 'cover', 'term', 'clip', 'model']),
  ifp: text.optional(), term: text.optional(), priority: z.number().int().min(1).max(3), size: z.tuple([z.number().int(), z.number().int()]).optional(), seconds: z.number().min(3).max(20).optional(),
  cast: z.array(text).optional(), scene: text, show: z.array(text).min(1), avoid: z.array(text).min(1), alt: text.max(140), ask: text.optional(),
  parts: z.array(z.strictObject({ id: z.string().regex(/^[a-z0-9-]+$/), name: text, note: text })).min(2).optional(),
})
export type Task = z.infer<typeof TaskSchema>
const NotesSchema = z.strictObject({ tool: text, made: text, licence: z.enum(['MIT', 'CC0-1.0']), checked: z.array(text).min(1), sources: z.array(z.url()).optional(), parts: z.record(z.string(), point).optional() })
const StyleSchema = z.object({ common: text, bands: z.record(z.string(), text), palette: text, cast: z.record(z.string(), text), never: z.array(text), kinds: z.record(z.string(), text) })

const json = (p: string): unknown => JSON.parse(readFileSync(p, 'utf8'))
const style = () => StyleSchema.parse(json(join(ROOT, 'style.json')))
const IMAGE = ['image.webp', 'image.png', 'image.jpg', 'image.svg']
export const mainFile = (t: Task) => (t.kind === 'image' ? IMAGE : t.kind === 'video' ? ['clip.mp4'] : ['model.glb']).map((f) => join(OUT, t.id, f)).find((f) => existsSync(f))
const hash = (f: string) => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 8)
const poster = (t: Task) => join(OUT, t.id, 'poster.webp')
const publicName = (t: Task, f: string) => `${t.id}.${hash(f)}.${t.kind === 'image' ? 'webp' : t.kind === 'video' ? 'mp4' : 'glb'}`

export function readTasks(ifps: Ifp[]) {
  const errors: string[] = [], tasks: Task[] = [], s = style(), byId = new Map(ifps.map((i) => [i.id, i]))
  for (const f of readdirSync(join(ROOT, 'tasks')).filter((x) => x.endsWith('.json')).sort()) {
    const at = `visuals/tasks/${f}`, r = TaskSchema.safeParse(json(join(ROOT, 'tasks', f)))
    if (!r.success) { errors.push(...r.error.issues.map((i) => `${at}: ${i.path.join('.')} ${i.message}`)); continue }
    const t = r.data, i = byId.get(t.ifp ?? '')
    tasks.push(t)
    if (`${t.id}.json` !== f) errors.push(`${at}: id must equal the file name`)
    if (t.slot !== 'reference' && !i) errors.push(`${at}: unknown IFP ${t.ifp}`)
    if (t.slot === 'term' && i && !i.terms.some((x) => x.term === t.term)) errors.push(`${at}: ${i.id} has no term "${t.term}"`)
    if ({ reference: 'image', cover: 'image', term: 'image', clip: 'video', model: 'model' }[t.slot] !== t.kind) errors.push(`${at}: slot ${t.slot} does not take a ${t.kind}`)
    if (t.kind === 'video' && (!t.ask || !t.seconds)) errors.push(`${at}: a clip needs ask and seconds`)
    if (t.kind === 'model' ? !t.parts : !t.size) errors.push(`${at}: needs ${t.kind === 'model' ? 'parts' : 'size'}`)
    for (const c of t.cast ?? []) if (!s.cast[c]) errors.push(`${at}: unknown character ${c}`)
  }
  const seen = new Set<string>()
  for (const t of tasks) { const k = `${t.ifp} ${t.slot} ${t.term ?? t.id}`; if (seen.has(k)) errors.push(`visuals/tasks/${t.id}.json: another task already fills this place`); seen.add(k) }
  return { tasks, errors }
}

/** Adds what has been delivered to each IFP. */
export function attachMedia(ifps: Ifp[]) {
  const { tasks, errors } = readTasks(ifps), byId = new Map(ifps.map((i) => [i.id, i]))
  for (const t of tasks) {
    const f = mainFile(t), i = byId.get(t.ifp ?? '')
    if (!f || !i || t.slot === 'reference') continue
    const m: Media = { id: t.id, slot: t.slot, url: `/media/${publicName(t, f)}`, alt: t.alt }
    if (t.term) m.term = t.term
    if (t.ask) m.ask = t.ask
    if (t.kind === 'video' && existsSync(poster(t))) m.poster = `/media/${t.id}.${hash(poster(t))}.webp`
    if (t.parts) { const at = existsSync(join(OUT, t.id, 'notes.json')) ? NotesSchema.safeParse(json(join(OUT, t.id, 'notes.json'))).data?.parts ?? {} : {}; m.parts = t.parts.map((p) => at[p.id] ? { ...p, at: at[p.id]! } : p) }
    ;(i.media ??= []).push(m)
  }
  return errors
}

function checkClip(f: string, t: Task) {
  const b = readFileSync(f), bad: string[] = [], at = b.indexOf('mvhd')
  if (b.toString('latin1', 4, 8) !== 'ftyp') return ['is not an MP4 file']
  if (!b.includes('avc1')) bad.push('must use H.264')
  if (b.includes('soun')) bad.push('must have no sound track')
  if (b.indexOf('moov') > b.indexOf('mdat')) bad.push('must start playing before it is fully loaded, export with faststart')
  if (at > 0) { const long = b[at + 4] === 1, scale = b.readUInt32BE(at + (long ? 24 : 16)), len = long ? Number(b.readBigUInt64BE(at + 28)) : b.readUInt32BE(at + 20), s = len / scale; if (s > 20 || Math.abs(s - t.seconds!) > 3) bad.push(`lasts ${s.toFixed(1)} s, the task asks for ${t.seconds}`) }
  return bad
}
function checkModel(f: string, t: Task) {
  const b = readFileSync(f), bad: string[] = []
  if (b.toString('latin1', 0, 4) !== 'glTF') return ['is not a GLB file']
  const g = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))) as { extensionsRequired?: string[]; nodes?: { name?: string }[]; meshes?: { name?: string; primitives: { indices?: number; attributes: { POSITION: number } }[] }[]; accessors?: { count: number }[]; buffers?: { uri?: string }[]; images?: { uri?: string }[] }
  if (g.extensionsRequired?.length) bad.push(`needs extensions the app does not load: ${g.extensionsRequired.join(', ')}`)
  if ([...(g.buffers ?? []), ...(g.images ?? [])].some((x) => x.uri && !x.uri.startsWith('data:'))) bad.push('must hold everything inside the file')
  const tri = (g.meshes ?? []).flatMap((m) => m.primitives).reduce((n, p) => n + (g.accessors?.[p.indices ?? p.attributes.POSITION]?.count ?? 0) / 3, 0)
  if (tri > 60_000) bad.push(`has ${Math.round(tri)} triangles, the limit is 60000`)
  const names = [...(g.nodes ?? []), ...(g.meshes ?? [])].map((n) => n.name ?? '')
  for (const p of t.parts!) if (!names.some((n) => n === p.id || n.startsWith(`${p.id}.`) || n.startsWith(`${p.id}_`))) bad.push(`has no mesh or group named ${p.id}`)
  return bad
}
export async function checkDeliveries(tasks: Task[]) {
  const errors: string[] = [], byId = new Map(tasks.map((t) => [t.id, t])), sharp = (await import('sharp')).default
  for (const d of readdirSync(OUT, { withFileTypes: true }).filter((x) => x.isDirectory())) {
    const at = `visuals/out/${d.name}`, t = byId.get(d.name)
    if (!t) { errors.push(`${at}: no task has this id`); continue }
    const f = mainFile(t), say = (m: string) => errors.push(`${at}: ${m}`)
    if (!f) { say(`expected ${t.kind === 'image' ? IMAGE.join(' or ') : t.kind === 'video' ? 'clip.mp4' : 'model.glb'}`); continue }
    const allowed = [f, join(OUT, t.id, 'notes.json'), ...(t.kind === 'video' ? [poster(t)] : [])]
    for (const x of readdirSync(join(OUT, d.name))) if (!allowed.includes(join(OUT, d.name, x))) say(`${x} does not belong here`)
    const limit = t.kind === 'model' ? 4 : 8, mb = statSync(f).size / MB
    if (mb > limit) say(`${mb.toFixed(1)} MB is over the limit of ${limit} MB`)
    if (!existsSync(join(OUT, t.id, 'notes.json'))) say('notes.json is missing')
    else { const n = NotesSchema.safeParse(json(join(OUT, t.id, 'notes.json'))); if (!n.success) for (const i of n.error.issues) say(`notes.json ${i.path.join('.')} ${i.message}`); else if (t.parts) for (const p of t.parts) if (!n.data.parts?.[p.id]) say(`notes.json has no position for part ${p.id}`) }
    for (const pic of t.kind === 'image' ? [f] : t.kind === 'video' ? [poster(t)] : []) {
      if (!existsSync(pic)) { say('poster.webp is missing'); continue }
      const m = await sharp(pic).metadata(), [w, h] = t.size!
      if (Math.abs(m.width / m.height - w / h) > 0.03) say(`picture is ${m.width} by ${m.height}, the task asks for the shape of ${w} by ${h}`)
      if (m.format !== 'svg' && m.width < w * 0.66) say(`picture is only ${m.width} pixels wide, the task asks for ${w}`)
    }
    if (t.kind === 'video') checkClip(f, t).forEach((m) => say(`clip.mp4 ${m}`))
    if (t.kind === 'model') checkModel(f, t).forEach((m) => say(`model.glb ${m}`))
  }
  return errors
}

/** A prompt that needs no other file, so it can be pasted into any tool. */
export function promptOf(t: Task, ifps: Ifp[]) {
  const s = style(), i = ifps.find((x) => x.id === t.ifp), band = i ? bandOf(i.grades) : 'middle', list = (xs: string[]) => xs.map((x) => `- ${x}`).join('\n')
  const cast = t.cast?.map((c) => `- ${s.cast[c]}`).join('\n')
  const file = t.kind === 'image' ? 'image.webp (PNG, JPG and SVG are fine too)' : t.kind === 'video' ? 'clip.mp4 and poster.webp' : 'model.glb'
  return [
    `SCENE\n${t.scene}`, `MUST BE TRUE\n${list(t.show)}`,
    cast && `CHARACTERS (keep exactly, about three heads tall for the children)\n${cast}${t.id === 'ref-cast' ? '' : '\nAttach visuals/out/ref-cast as reference when it exists.'}`,
    `LOOK\n${s.common}\n${s.bands[band]}\n${s.palette}`, `AVOID\n${list([...t.avoid, ...s.never])}`,
    t.parts && `PARTS (use these ids as mesh or group names)\n${t.parts.map((p) => `- ${p.id}: ${p.name}`).join('\n')}`,
    `OUTPUT\n${s.kinds[t.kind]}\n${t.size ? `Size ${t.size[0]} by ${t.size[1]} pixels${t.seconds ? `, about ${t.seconds} seconds` : ''}. ` : ''}Files: ${file}, and notes.json.`,
  ].filter(Boolean).join('\n\n')
}
export function indexOf(tasks: Task[], ifps: Ifp[]) {
  const sorted = [...tasks].sort((a, b) => a.priority - b.priority || (a.slot === 'reference' ? -1 : b.slot === 'reference' ? 1 : 0) || a.id.localeCompare(b.id))
  const done = sorted.filter((t) => mainFile(t)).length
  return `# Visual tasks\n\nGenerated by \`pnpm visuals:index\`. Do not edit. ${done} of ${tasks.length} delivered. Read \`MASTER.md\` first. Every block below is a complete prompt.\n\n| Task | Kind | Used in | Priority | Status |\n|---|---|---|---|---|\n${sorted.map((t) => { const i = ifps.find((x) => x.id === t.ifp); return `| [${t.id}](#${t.id}) | ${t.kind} | ${i ? `${i.title}${t.term ? `, "${t.term}"` : ''} (${bandOf(i.grades)})` : 'reference'} | ${t.priority} | ${mainFile(t) ? 'delivered' : 'open'} |` }).join('\n')}\n\n${sorted.map((t) => `## ${t.id}\n\nDeliver to \`visuals/out/${t.id}/\`.\n\n\`\`\`text\n${promptOf(t, ifps)}\n\`\`\``).join('\n\n')}\n`
}

/** Shrinks pictures and copies everything to web/public/media with the hash in the name. */
export async function publish(tasks: Task[]) {
  const sharp = (await import('sharp')).default
  rmSync(MEDIA, { recursive: true, force: true }); mkdirSync(MEDIA, { recursive: true })
  let n = 0
  for (const t of tasks) {
    const f = mainFile(t); if (!f || t.slot === 'reference') continue
    n++
    const pic = (from: string, to: string, width: number) => sharp(from, { density: 150 }).resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(join(MEDIA, to))
    if (t.kind === 'image') await pic(f, publicName(t, f), 1600)
    else writeFileSync(join(MEDIA, publicName(t, f)), readFileSync(f))
    if (t.kind === 'video') await pic(poster(t), `${t.id}.${hash(poster(t))}.webp`, 1600)
  }
  console.log(`${n} visuals in ${MEDIA}`)
}
