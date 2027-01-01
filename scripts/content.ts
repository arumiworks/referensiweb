/** Reads and checks everything in content/. Used by the checker, the SQL builder and the tests. */
import { readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import type { z } from 'zod'
import type { CurriculumFile, Topic } from '../shared/curriculum.ts'
import type { Ifp } from '../shared/ifp.ts'
import { IfpSchema, SourceFileSchema } from '../shared/ifp.ts'
import { MODES, modesOf } from '../shared/modes.ts'
import { SUBJECTS } from '../shared/subjects.ts'
import { attachMedia } from './visuals.ts'

const json = (p: string) => JSON.parse(readFileSync(p, 'utf8'))
const files = (dir: string) =>
  readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()

export function readContent(root = 'content') {
  const errors: string[] = []
  const curriculum: CurriculumFile[] = files(join(root, 'curriculum')).map((f) => json(join(root, 'curriculum', f)))
  const topics = new Map<string, Topic>(curriculum.flatMap((c) => c.topics.map((t) => [t.code, t] as const)))

  const ifps: Ifp[] = []
  for (const f of files(join(root, 'ifp'))) {
    const at = `ifp/${f}`
    const r = IfpSchema.safeParse(json(join(root, 'ifp', f)))
    if (!r.success) {
      errors.push(...r.error.issues.map((i) => `${at}: ${i.path.join('.')} ${i.message}`))
      continue
    }
    const i = r.data
    ifps.push(i)
    if (i.id !== basename(f, '.json')) errors.push(`${at}: id must equal the file name`)
    for (const code of i.topics) {
      const t = topics.get(code)
      if (!t) errors.push(`${at}: unknown topic ${code}`)
      else if (i.grades.length && !i.grades.includes(t.grade)) errors.push(`${at}: topic ${code} is grade ${t.grade}, which is not in grades`)
    }
    if (i.subject !== 'umum' && i.topics.length === 0 && !i.grades.some((g) => g > 9))
      errors.push(`${at}: no topic, so say so with subject "umum" or enrichment grades`)
    const dup = (xs: string[], what: string) => {
      const s = new Set<string>()
      for (const x of xs) {
        if (s.has(x)) errors.push(`${at}: ${what} "${x}" appears twice`)
        s.add(x)
      }
    }
    dup(
      i.terms.map((t) => t.term),
      'term',
    )
    dup(
      i.terms.map((t) => t.meaning),
      'meaning',
    )
    dup(
      i.questions.map((q) => q.q + q.options[0]),
      'question',
    )
    for (const q of i.questions) dup(q.options, 'option')
    for (const set of new Set(i.groups.map((g) => g.set))) {
      const gs = i.groups.filter((g) => g.set === set)
      if (gs.length < 2) errors.push(`${at}: group set ${set} needs at least two groups`)
      dup(
        gs.flatMap((g) => g.items),
        'group item',
      )
    }
    for (const s of i.sequences) dup(s.steps, 'step')
    if (!modesOf(i).length) errors.push(`${at}: nothing to play`)
    if (i.status === 'reviewed' && !i.reviewer) errors.push(`${at}: reviewed needs a reviewer name`)
    if (/[—]|\bdll\b|\s&\s/.test(JSON.stringify([i.title, i.summary, i.note ?? '']))) errors.push(`${at}: text breaks the writing rules (em dash, dll, &)`)
  }
  if (new Set(ifps.map((i) => i.id)).size !== ifps.length) errors.push('duplicate IFP id')

  errors.push(...attachMedia(ifps))
  const byId = new Map(ifps.map((i) => [i.id, i]))
  const sources: z.infer<typeof SourceFileSchema>[] = []
  for (const f of files(join(root, 'sources'))) {
    const r = SourceFileSchema.safeParse(json(join(root, 'sources', f)))
    if (!r.success) {
      errors.push(...r.error.issues.map((i) => `sources/${f}: ${i.path.join('.')} ${i.message}`))
      continue
    }
    sources.push(r.data)
    for (const s of r.data.items) {
      const at = `sources/${f}: "${s.title}"`
      if (s.fit === 'none') {
        if (!s.why) errors.push(`${at} needs a reason`)
        continue
      }
      const i = byId.get(s.ifp ?? '')
      if (!i) errors.push(`${at} points at unknown IFP ${s.ifp}`)
      else if (s.mode && !(modesOf(i) as string[]).includes(s.mode)) errors.push(`${at}: ${i.id} has no mode ${s.mode}`)
    }
  }
  const known = new Set<string>(Object.values(SUBJECTS).flatMap((s) => [...s.map]))
  return { ifps, topics, curriculum, sources, errors, known, modes: MODES }
}
