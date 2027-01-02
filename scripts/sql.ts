import { basename } from 'node:path'
import { modesOf } from '../shared/modes.ts'
import { previewOf } from '../shared/preview.ts'
import type { readContent } from './content.ts'

const q = (v: string | number) => (typeof v === 'number' ? String(v) : `'${v.replaceAll("'", "''")}'`)
const row = (table: string, v: (string | number)[]) => `INSERT INTO ${table} VALUES (${v.map(q).join(',')});`

/** Statements that rebuild the read model. One statement per line. */
export function buildSql({ ifps, curriculum, topics, sources }: ReturnType<typeof readContent>): string[] {
  return [
    ...['ifp', 'ifp_topic', 'curriculum', 'topic', 'outcome', 'source'].map((t) => `DELETE FROM ${t};`),
    ...ifps.map((i) => {
      const { $schema: _, ...body } = i
      const search = [i.title, i.summary, ...i.terms.map((t) => t.term), ...i.topics.map((c) => topics.get(c)!.title)].join(' ').toLowerCase()
      return row('ifp', [
        i.id,
        i.title,
        i.summary,
        i.subject,
        JSON.stringify(i.grades),
        JSON.stringify(modesOf(i)),
        i.status,
        i.topics.length,
        JSON.stringify(previewOf(i)),
        search,
        JSON.stringify(body),
      ])
    }),
    ...ifps.flatMap((i) => i.topics.map((t) => row('ifp_topic', [i.id, t]))),
    ...curriculum.flatMap((c) => [
      ...c.levels.map((l) => row('curriculum', [c.code, l, c.name, c.kind])),
      ...c.topics.map((t) => row('topic', [t.code, t.subject, t.grade, t.semester, t.title, JSON.stringify(t)])),
      ...c.outcomes.map((o) => row('outcome', [o.code, c.code, o.phase, o.element, o.text])),
    ]),
    ...sources.map((s) => row('source', [basename(new URL(s.url).hostname), s.site, s.url, JSON.stringify(s)])),
  ].map((s) => s.replaceAll('\n', ' '))
}
