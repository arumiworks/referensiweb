/** Takes a raw result from visuals/inbox, brings it to the shape the task asks for, and puts it in visuals/out. See .claude/skills/install-visual. */
import { execFileSync } from 'node:child_process'
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { bandOf } from '../shared/age.ts'
import type { Ifp } from '../shared/ifp.ts'
import type { Task } from './visuals.ts'
import { checkDeliveries, INBOX, lookOf, mainFile, NotesSchema, OUT, sizeOf } from './visuals.ts'

export const FOCUS = ['centre', 'top', 'bottom', 'left', 'right'] as const
export type Focus = (typeof FOCUS)[number]
const PICTURE = ['.png', '.jpg', '.jpeg', '.webp', '.svg'],
  MAX_CUT = 0.2,
  RAW = 'visuals/.raw'
const only = (dir: string, exts: string[], what: string) => {
  const found = readdirSync(dir).filter((f) => exts.includes(extname(f).toLowerCase()))
  if (found.length !== 1) throw new Error(`${dir}: expected one ${what}, found ${found.length || 'none'}`)
  return join(dir, found[0]!)
}

async function picture(from: string, to: string, [w, h]: readonly [number, number], focus: Focus) {
  const sharp = (await import('sharp')).default,
    m = await sharp(from, { density: 150 }).metadata()
  const [iw, ih] = (m.orientation ?? 1) >= 5 ? [m.height, m.width] : [m.width, m.height],
    want = w / h,
    has = iw / ih,
    cut = 1 - Math.min(want / has, has / want)
  if (cut > MAX_CUT)
    throw new Error(
      `${from}: ${iw} by ${ih} is too far from ${w} by ${h}. Cutting it would lose ${Math.round(cut * 100)} percent, so make it again in the right shape`,
    )
  const width = Math.round(Math.min(w, has > want ? ih * want : iw))
  await sharp(from, { density: 150 })
    .autoOrient()
    .resize({ width, height: Math.round(width / want), fit: 'cover', position: focus })
    .webp({ quality: 90, effort: 6 })
    .toFile(to)
}

/**
 * Works in a folder of its own first, so a result that fails leaves the inbox and the delivered files as they were.
 * The raw files move to `raw`, which git ignores. Without anything in the inbox it installs from there again, for another focus.
 */
export async function install(
  t: Task,
  {
    focus = 'centre',
    replace = false,
    inbox = INBOX,
    out = OUT,
    raw = RAW,
  }: { focus?: Focus; replace?: boolean; inbox?: string; out?: string; raw?: string } = {},
) {
  const fresh = existsSync(join(inbox, t.id)),
    from = join(fresh ? inbox : raw, t.id),
    target = join(out, t.id)
  if (!existsSync(from)) throw new Error(`${from} does not exist`)
  if (existsSync(target) && fresh && !replace && !t.redo) throw new Error(`${target} is already delivered. Add --replace when the owner wants the new one`)
  const notes = join(from, 'notes.json')
  if (!existsSync(notes)) throw new Error(`${notes} is missing`)
  const n = NotesSchema.safeParse(JSON.parse(readFileSync(notes, 'utf8')))
  if (!n.success) throw new Error(n.error.issues.map((i) => `${notes}: ${i.path.join('.')} ${i.message}`).join('\n'))

  const temp = mkdtempSync(join(tmpdir(), 'visual-')),
    work = join(temp, t.id)
  try {
    mkdirSync(work)
    copyFileSync(notes, join(work, 'notes.json'))
    if (t.kind === 'image') await picture(only(from, PICTURE, 'picture'), join(work, 'image.webp'), t.size!, focus)
    if (t.kind === 'video') {
      copyFileSync(only(from, ['.mp4'], 'MP4'), join(work, 'clip.mp4'))
      await picture(only(from, PICTURE, 'poster picture'), join(work, 'poster.webp'), t.size!, focus)
    }
    if (t.kind === 'model') {
      copyFileSync(only(from, ['.glb'], 'GLB'), join(work, 'model.glb'))
      await picture(only(from, PICTURE, 'still picture'), join(work, 'poster.webp'), sizeOf(t), focus)
    }
    const errors = await checkDeliveries([t], temp)
    if (errors.length) throw new Error(errors.join('\n'))
    rmSync(target, { recursive: true, force: true })
    mkdirSync(target, { recursive: true })
    for (const f of readdirSync(work)) copyFileSync(join(work, f), join(target, f))
    if (fresh) {
      rmSync(join(raw, t.id), { recursive: true, force: true })
      cpSync(from, join(raw, t.id), { recursive: true })
      rmSync(from, { recursive: true })
    }
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}

const label = (s: string, width: number) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="26"><text x="0" y="18" font-family="sans-serif" font-size="15" fill="#18181b">${s}</text></svg>`,
  )
/** One picture to judge a delivery with: as the app cuts it, small, without colour, and beside others of the same look and age band. */
export async function sheet(t: Task, tasks: Task[], ifps: Ifp[], dir = 'visuals/.sheet') {
  const sharp = (await import('sharp')).default,
    main = mainFile(t)
  if (!main) throw new Error(`${t.id} is not delivered yet`)
  if (t.kind === 'model') throw new Error(`${t.id} is a model. Look at it on the board, see .claude/skills/install-visual`)
  mkdirSync(dir, { recursive: true })
  const to = join(dir, `${t.id}.png`)
  if (t.kind === 'video') {
    try {
      execFileSync('ffmpeg', [
        '-y',
        '-v',
        'error',
        '-i',
        main,
        '-vf',
        `fps=${9 / t.seconds!},scale=480:-2,tile=3x3:padding=8:color=white`,
        '-frames:v',
        '1',
        to,
      ])
    } catch {
      throw new Error('This sheet needs ffmpeg. Without it, watch the clip itself')
    }
    return to
  }
  const band = (x: Task) => {
    const i = ifps.find((y) => y.id === x.ifp)
    return i ? bandOf(i.grades) : null
  }
  const near = tasks
    .filter((x) => x.id !== t.id && x.kind === 'image' && mainFile(x) && !x.redo && lookOf(x) === lookOf(t) && (band(x) === band(t) || x.slot === 'reference'))
    .sort((a, b) => Number(b.slot === t.slot) - Number(a.slot === t.slot))
    .slice(0, 3)
  const cut = (f: string, w: number, h: number) => sharp(f, { density: 150 }).resize(w, h, { fit: 'cover' })
  const wide = t.size![0] / t.size![1],
    bw = wide > 1.2 ? 960 : 720,
    bh = Math.round(bw / wide),
    small = Math.round(200 / wide),
    right = bw + 80
  const put = async (s: ReturnType<typeof sharp>, left: number, top: number, text: string, w: number) => [
    { input: label(text, w), left, top },
    { input: await s.png().toBuffer(), left, top: top + 28 },
  ]
  // The card of today cuts a cover to a strip, the start screen shows it whole. Change these two together with the screens.
  const cuts =
      t.slot === 'cover'
        ? [
            ...(await put(cut(main, 520, 251), right, 30, 'On a catalogue card today, cut', 520)),
            ...(await put(cut(main, 520, 390), right, 330, 'On the start screen today', 520)),
          ]
        : [],
    low = cuts.length ? 770 : 30
  const parts = [
    ...(await put(cut(main, bw, bh), 40, 30, `${t.id}, whole picture`, bw)),
    ...cuts,
    ...(await put(cut(main, 200, small), right, low, 'Small', 200)),
    ...(await put(cut(main, 200, small).grayscale(), right + 260, low, 'No colour', 200)),
  ]
  for (const [k, x] of near.entries())
    parts.push(...(await put(cut(mainFile(x)!, 300, Math.round((300 * x.size![1]) / x.size![0])), 40 + k * 330, bh + 100, `Beside ${x.id}`, 300)))
  await sharp({ create: { width: right + 560, height: Math.max(bh + 460, 940), channels: 3, background: '#ffffff' } })
    .composite(parts)
    .png()
    .toFile(to)
  return to
}
