/** Pictures, clips and 3D models made by other agents: checks them, writes the prompts, and puts them in the build. See visuals/README.md. */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { bandOf } from '../shared/age.ts'
import type { Ifp } from '../shared/ifp.ts'
import type { Media } from '../shared/media.ts'

const ROOT = 'visuals', MEDIA = 'web/public/media', MB = 1024 * 1024
/** Raw files wait in INBOX until `pnpm visuals:install` has put them in OUT. */
export const INBOX = join(ROOT, 'inbox'), OUT = join(ROOT, 'out')
const text = z.string().trim().min(1), point = z.tuple([z.number(), z.number(), z.number()])
const TaskSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/), kind: z.enum(['image', 'video', 'model']), slot: z.enum(['reference', 'cover', 'term', 'clip', 'model']),
  ifp: text.optional(), term: text.optional(), /** 0 is the pilot: the owner approves these before the rest is made. */
  priority: z.number().int().min(0).max(3), size: z.tuple([z.number().int(), z.number().int()]).optional(), seconds: z.number().min(3).max(20).optional(),
  cast: z.array(text).optional(), scene: text, show: z.array(text).min(1), avoid: z.array(text).min(1), alt: text.max(140), ask: text.optional(),
  parts: z.array(z.strictObject({ id: z.string().regex(/^[a-z0-9-]+$/), name: text, note: text })).min(2).optional(),
})
export type Task = z.infer<typeof TaskSchema>
const filled = text.refine((x) => !x.startsWith('<'), 'still holds the example text')
export const NotesSchema = z.strictObject({ tool: filled, made: z.iso.date(), licence: z.enum(['MIT', 'CC0-1.0']), checked: z.array(filled).min(1), sources: z.array(z.url().refine((x) => !x.includes('example.org'), 'still holds the example address')).optional(), parts: z.record(z.string(), point).optional() })
const StyleSchema = z.object({ common: text, bands: z.record(z.string(), text), palette: text, cast: z.record(z.string(), text), never: z.array(text), slots: z.record(z.string(), text) })

const json = (p: string): unknown => JSON.parse(readFileSync(p, 'utf8'))
const style = () => StyleSchema.parse(json(join(ROOT, 'style.json')))
const IMAGE = ['image.webp', 'image.png', 'image.jpg', 'image.svg']
export const mainFile = (t: Task, out = OUT) => (t.kind === 'image' ? IMAGE : t.kind === 'video' ? ['clip.mp4'] : ['model.glb']).map((f) => join(out, t.id, f)).find((f) => existsSync(f))
/** Change WIDTH or THUMB and every address changes with it, because browsers keep these files for a year. */
const WIDTH = 1920, THUMB = 640
const hash = (f: string) => createHash('sha256').update(`${WIDTH} ${THUMB}`).update(readFileSync(f)).digest('hex').slice(0, 8)
const poster = (t: Task, out = OUT) => join(out, t.id, 'poster.webp')
const thumbName = (t: Task, f: string) => `${t.id}.${hash(f)}.s.webp`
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
    if (t.term && t.alt.toLowerCase().includes(t.term.toLowerCase())) errors.push(`${at}: alt gives the answer "${t.term}" away`)
    if (t.slot === 'cover' && t.size && Math.abs(t.size[0] / t.size[1] - 16 / 9) > 0.01) errors.push(`${at}: a cover is 16 by 9`)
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
    if (t.slot === 'cover') m.thumb = `/media/${thumbName(t, f)}`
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
export async function checkDeliveries(tasks: Task[], out = OUT) {
  const errors: string[] = [], byId = new Map(tasks.map((t) => [t.id, t])), sharp = (await import('sharp')).default
  for (const d of readdirSync(out, { withFileTypes: true }).filter((x) => x.isDirectory())) {
    const at = `visuals/out/${d.name}`, t = byId.get(d.name)
    if (!t) { errors.push(`${at}: no task has this id`); continue }
    const f = mainFile(t, out), say = (m: string) => errors.push(`${at}: ${m}`)
    if (!f) { say(`expected ${t.kind === 'image' ? IMAGE.join(' or ') : t.kind === 'video' ? 'clip.mp4' : 'model.glb'}`); continue }
    const notes = join(out, t.id, 'notes.json'), allowed = [f, notes, ...(t.kind === 'video' ? [poster(t, out)] : [])]
    for (const x of readdirSync(join(out, d.name))) if (!allowed.includes(join(out, d.name, x))) say(`${x} does not belong here`)
    const limit = { image: 2, video: 8, model: 4 }[t.kind], mb = statSync(f).size / MB
    if (mb > limit) say(`${mb.toFixed(1)} MB is over the limit of ${limit} MB`)
    if (!existsSync(notes)) say('notes.json is missing')
    else { const n = NotesSchema.safeParse(json(notes)); if (!n.success) for (const i of n.error.issues) say(`notes.json ${i.path.join('.')} ${i.message}`); else if (t.parts) for (const p of t.parts) if (!n.data.parts?.[p.id]) say(`notes.json has no position for part ${p.id}`) }
    for (const pic of t.kind === 'image' ? [f] : t.kind === 'video' ? [poster(t, out)] : []) {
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

/** What to paste into an image, video or 3D tool. It needs no other file. */
export function promptOf(t: Task, ifps: Ifp[]) {
  const s = style(), i = ifps.find((x) => x.id === t.ifp), list = (xs: string[]) => xs.map((x) => `- ${x}`).join('\n')
  const cast = t.cast?.map((c) => `- ${s.cast[c]}`).join('\n')
  return [
    `SCENE\n${t.scene}`, `MUST BE TRUE\n${list(t.show)}`,
    cast && `CHARACTERS (keep exactly, about three heads tall for the children, their clothes come on top of the palette)\n${cast}${t.slot === 'reference' ? '' : '\nAttach the picture in visuals/out/ref-cast as reference.'}`,
    // A reference sheet belongs to every age, so it gets no band.
    `LOOK\n${[s.common, i && s.bands[bandOf(i.grades)], s.palette].filter(Boolean).join('\n')}`, `AVOID\n${list([...t.avoid, ...s.never])}`,
    t.parts && `PARTS (use these ids as mesh or group names)\n${t.parts.map((p) => `- ${p.id}: ${p.name}`).join('\n')}`,
    `OUTPUT\n${s.slots[t.slot]}${t.size ? `\n${t.size[0]} by ${t.size[1]} pixels${t.seconds ? `, about ${t.seconds} seconds` : ''}.` : ''}`,
  ].filter(Boolean).join('\n\n')
}

const useOf = (t: Task, ifps: Ifp[]) => { const i = ifps.find((x) => x.id === t.ifp); return i ? `${i.title}${t.term ? `, "${t.term}"` : ''} (${bandOf(i.grades)})` : 'guides every picture with characters' }
/** One page per task: the prompt and how to hand the result over. An agent reads this and MASTER.md, nothing else. */
export function briefOf(t: Task, ifps: Ifp[]) {
  const min = t.size && Math.ceil(t.size[0] * 0.66), notes = {
    tool: '<tool and model>', made: 'YYYY-MM-DD', licence: 'CC0-1.0', checked: ['<what you checked yourself, one line each>'], sources: ['https://example.org/page-you-checked'],
    ...(t.parts ? { parts: Object.fromEntries(t.parts.map((p) => [p.id, []])) } : {}),
  }
  const file = {
    image: `one picture. Any file name, PNG, JPG, WebP or SVG. Ask your tool for the shape closest to ${t.size?.join(' by ')}, at least ${min} pixels wide. The installer cuts off at most 20 percent to reach the exact shape`,
    video: `one MP4 (H.264, no sound track, faststart, up to 8 MB, ${t.seconds} seconds give or take 3) and its best frame as a picture`,
    model: 'one GLB (up to 4 MB and 60 000 triangles, no Draco, Meshopt or KTX2, everything inside the file)',
  }[t.kind]
  return `# ${t.id}

Generated by \`pnpm visuals:index\` from \`../tasks/${t.id}.json\`. Do not edit.

For: ${useOf(t, ifps)}. Kind: ${t.kind}. Priority: ${t.priority}.

## Prompt

Adapt the wording to your tool. Never change the facts, the counts or the characters.

\`\`\`text
${promptOf(t, ifps)}
\`\`\`

## Hand over

Folder: \`visuals/inbox/${t.id}/\`

- **The file:** ${file}.
- **\`notes.json\`:** replace the example text. List only checks you did.${t.parts ? ' `parts` holds the marker of each part as three numbers, x, y and z, in the coordinates of the file.' : ''}

\`\`\`json
${JSON.stringify(notes, null, 2)}
\`\`\`
`
}

const byPriority = (a: Task, b: Task) => a.priority - b.priority || (a.slot === 'reference' ? -1 : b.slot === 'reference' ? 1 : 0) || a.id.localeCompare(b.id)
/** The queue. It holds no status: a line that changes with every delivery would make every two pull requests collide. */
export function indexOf(tasks: Task[], ifps: Ifp[]) {
  const table = (ts: Task[]) => `| Task | Kind | Size | Used in | Priority |\n|---|---|---|---|---|\n${ts.map((t) => `| [${t.id}](briefs/${t.id}.md) | ${t.kind} | ${t.size?.join(' x ') ?? 'GLB'} | ${useOf(t, ifps)} | ${t.priority} |`).join('\n')}`
  const sorted = [...tasks].sort(byPriority), pilot = sorted.filter((t) => t.priority === 0), rest = sorted.filter((t) => t.priority > 0)
  return `# Visual tasks

Generated by \`pnpm visuals:index\`. Do not edit. Each name opens a brief with the whole prompt.

A task is **open** when \`visuals/out/<task>/\` does not exist and no open pull request names it. \`pnpm visuals\` prints the state of all tasks.
${pilot.length ? `
## Pilot, make these first

They set the look. Make nothing else until all of them are in \`visuals/out/\`, because that means that the owner has approved them. After that, attach them as style reference.

${table(pilot)}
` : ''}
## Queue

${table(rest)}
`
}

/** Raw files may wait on a branch. They never reach main, so the check stays red until someone installs them. */
export const checkInbox = (tasks: Task[], inbox = INBOX) => readdirSync(inbox, { withFileTypes: true }).filter((x) => x.name !== '.gitkeep').map((d) => {
  if (!d.isDirectory()) return `visuals/inbox/${d.name}: put it in a folder with the name of its task`
  return `visuals/inbox/${d.name}: ${tasks.some((t) => t.id === d.name) ? `waiting for the installer. Run pnpm visuals:install ${d.name}` : 'no task has this id'}`
})
export const waiting = (tasks: Task[], inbox = INBOX) => tasks.filter((t) => existsSync(join(inbox, t.id)))
/** For the terminal and the summary page of a CI run. */
export function statusOf(tasks: Task[]) {
  const wait = waiting(tasks), done = tasks.filter((t) => mainFile(t)), open = tasks.filter((t) => !wait.includes(t) && !done.includes(t)).sort(byPriority)
  const names = (ts: Task[], n = 8) => ts.length ? `: ${ts.slice(0, n).map((t) => t.id).join(', ')}${ts.length > n ? ' ...' : ''}` : ''
  return [`${tasks.length} visual tasks`, `- ${done.length} delivered${names(done)}`, `- ${wait.length} waiting in the inbox${names(wait)}`, `- ${open.length} open${names(open)}`].join('\n')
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
    if (t.kind === 'image') await pic(f, publicName(t, f), WIDTH)
    else writeFileSync(join(MEDIA, publicName(t, f)), readFileSync(f))
    if (t.slot === 'cover') await pic(f, thumbName(t, f), THUMB)
    if (t.kind === 'video') await pic(poster(t), `${t.id}.${hash(poster(t))}.webp`, WIDTH)
  }
  console.log(`${n} visuals in ${MEDIA}`)
}
