import type { Outcome, Topic } from '../shared/curriculum.ts'
import { mapId, PUSAT_MODUL, phaseOf } from '../shared/curriculum.ts'
import type { Ifp } from '../shared/ifp.ts'
import type { Mode } from '../shared/modes.ts'
import { MODES } from '../shared/modes.ts'
import type { Subject } from '../shared/subjects.ts'
import { SUBJECTS } from '../shared/subjects.ts'

const PER_PAGE = 24
interface Row {
  id: string
  title: string
  summary: string
  subject: Subject
  grades: string
  modes: string
  status: string
  topics: number
  preview: string
}
const COLS = 'i.id, i.title, i.summary, i.subject, i.grades, i.modes, i.status, i.topics, i.preview'
const card = (r: Row) => ({ ...r, grades: JSON.parse(r.grades) as number[], modes: JSON.parse(r.modes) as Mode[], preview: JSON.parse(r.preview) as unknown })
const LEVEL = { fondasi: [0, 0], sd: [1, 6], smp: [7, 9], lanjut: [10, 12] } as const

export interface Filter {
  subject?: string | undefined
  level?: keyof typeof LEVEL | undefined
  grade?: number | undefined
  mode?: string | undefined
  topic?: string | undefined
  q?: string | undefined
  page?: number | undefined
  perPage?: number | undefined
}
export async function listIfps(db: D1Database, f: Filter) {
  const where: string[] = [],
    bind: (string | number)[] = []
  const add = (sql: string, ...v: (string | number)[]) => {
    where.push(sql)
    bind.push(...v)
  }
  if (f.subject) add('i.subject = ?', f.subject)
  // An IFP without grades suits every grade.
  const range = f.grade !== undefined ? [f.grade, f.grade] : f.level ? LEVEL[f.level] : null
  if (range) add("(i.grades = '[]' OR EXISTS (SELECT 1 FROM json_each(i.grades) g WHERE g.value BETWEEN ? AND ?))", range[0]!, range[1]!)
  if (f.mode) add('EXISTS (SELECT 1 FROM json_each(i.modes) m WHERE m.value = ?)', f.mode)
  if (f.topic) add('EXISTS (SELECT 1 FROM ifp_topic t WHERE t.ifp = i.id AND t.topic = ?)', f.topic)
  for (const w of (f.q ?? '').toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6)) add("i.search LIKE ? ESCAPE '\\'", `%${w.replace(/[\\%_]/g, '\\$&')}%`)
  const sql = where.length ? `WHERE ${where.join(' AND ')}` : ''
  const per = f.perPage ?? PER_PAGE,
    page = f.page ?? 1
  const [count, rows] = await db.batch<Row & { n: number }>([
    db.prepare(`SELECT COUNT(*) n FROM ifp i ${sql}`).bind(...bind),
    db.prepare(`SELECT ${COLS} FROM ifp i ${sql} ORDER BY i.title COLLATE NOCASE LIMIT ? OFFSET ?`).bind(...bind, per, (page - 1) * per),
  ])
  const total = count!.results[0]!.n
  return { total, page, pages: Math.max(1, Math.ceil(total / per)), items: rows!.results.map(card) }
}

const outcomesOf = async (db: D1Database, codes: string[]) => {
  if (!codes.length) return []
  // D1 allows 100 bound values, so the list travels as one JSON value.
  return (
    await db
      .prepare('SELECT code, phase, element, text FROM outcome WHERE code IN (SELECT value FROM json_each(?)) ORDER BY code')
      .bind(JSON.stringify([...new Set(codes)]))
      .all<Outcome>()
  ).results
}

export async function oneIfp(db: D1Database, id: string) {
  const row = await db.prepare(`SELECT ${COLS}, i.body FROM ifp i WHERE i.id = ?`).bind(id).first<Row & { body: string }>()
  if (!row) return null
  const topics = (
    await db
      .prepare(
        'SELECT t.body, t.subject, t.grade, (SELECT name FROM curriculum c WHERE c.code = t.subject LIMIT 1) name FROM ifp_topic x JOIN topic t ON t.code = x.topic WHERE x.ifp = ? ORDER BY t.grade, t.code',
      )
      .bind(id)
      .all<{ body: string; subject: string; grade: number; name: string }>()
  ).results.map((t) => ({ ...(JSON.parse(t.body) as Topic), mapId: mapId(t.subject, t.grade), mapName: `${t.name} kelas ${t.grade}` }))
  const outcomes = await outcomesOf(
    db,
    topics.flatMap((t) => t.outcomes),
  )
  const related = topics.length
    ? (
        await db
          .prepare(
            `SELECT DISTINCT ${COLS} FROM ifp i JOIN ifp_topic x ON x.ifp = i.id WHERE x.topic IN (SELECT topic FROM ifp_topic WHERE ifp = ?1) AND i.id <> ?1 LIMIT 4`,
          )
          .bind(id)
          .all<Row>()
      ).results.map(card)
    : (await db.prepare(`SELECT ${COLS} FROM ifp i WHERE i.subject = ? AND i.id <> ? ORDER BY i.title LIMIT 4`).bind(row.subject, id).all<Row>()).results.map(
        card,
      )
  const body = JSON.parse(row.body) as Ifp
  return { ifp: body, modes: JSON.parse(row.modes) as Mode[], topics, outcomes, related }
}

/** Every subject and grade in the national curriculum, with how many topics already have an IFP. */
export const curriculumRows = async (db: D1Database) =>
  (
    await db
      .prepare(`
  SELECT t.subject code, t.grade, MIN(c.name) name, MIN(c.kind) kind, GROUP_CONCAT(DISTINCT c.level) levels, COUNT(DISTINCT t.code) topics, COUNT(DISTINCT x.topic) linked
  FROM topic t JOIN curriculum c ON c.code = t.subject LEFT JOIN ifp_topic x ON x.topic = t.code
  GROUP BY t.subject, t.grade ORDER BY t.subject, t.grade`)
      .all<{ code: string; grade: number; name: string; kind: string; levels: string; topics: number; linked: number }>()
  ).results.map((r) => ({
    ...r,
    id: mapId(r.code, r.grade),
    levels: r.levels.split(',').filter((l) => (r.grade < 7 ? l === 'sd' || l === 'mi' : l === 'smp' || l === 'mts')),
  }))

export async function curriculumPage(db: D1Database, id: string) {
  const m = /^([a-z]+)-([1-9])$/.exec(id)
  if (!m) return null
  const code = m[1]!.toUpperCase(),
    grade = Number(m[2])
  const [head, topics, links] = await db.batch<Record<string, string>>([
    db.prepare('SELECT name FROM curriculum WHERE code = ? LIMIT 1').bind(code),
    db.prepare('SELECT body FROM topic WHERE subject = ? AND grade = ? ORDER BY semester, code').bind(code, grade),
    db
      .prepare(
        'SELECT x.topic, i.id, i.title FROM ifp_topic x JOIN ifp i ON i.id = x.ifp JOIN topic t ON t.code = x.topic WHERE t.subject = ? AND t.grade = ? ORDER BY i.title',
      )
      .bind(code, grade),
  ])
  if (!topics!.results.length) return null
  const list = topics!.results.map((r) => {
    const t = JSON.parse(r.body!) as Topic
    return { ...t, ifps: links!.results.filter((l) => l.topic === t.code).map((l) => ({ id: l.id!, title: l.title! })) }
  })
  return {
    id,
    code,
    grade,
    phase: phaseOf(grade),
    name: head!.results[0]!.name!,
    moduleUrl: `${PUSAT_MODUL}/peta/${id}`,
    topics: list,
    outcomes: await outcomesOf(
      db,
      list.flatMap((t) => t.outcomes),
    ),
  }
}

export async function oneTopic(db: D1Database, code: string) {
  const t = await db.prepare('SELECT body FROM topic WHERE code = ?').bind(code).first<{ body: string }>()
  if (!t) return null
  const topic = JSON.parse(t.body) as Topic
  return { topic, outcomes: await outcomesOf(db, topic.outcomes), ifps: (await listIfps(db, { topic: code, perPage: 50 })).items }
}
export const sources = async (db: D1Database) =>
  (await db.prepare('SELECT body FROM source ORDER BY site').all<{ body: string }>()).results.map((r) => JSON.parse(r.body) as unknown)

export async function meta(db: D1Database, grade?: number) {
  const gradeSql =
    grade === undefined
      ? 'SELECT subject, COUNT(*) n FROM ifp GROUP BY subject'
      : "SELECT subject, COUNT(*) n FROM ifp i WHERE i.grades = '[]' OR EXISTS (SELECT 1 FROM json_each(i.grades) g WHERE g.value = ?) GROUP BY subject"
  const subjectQ = grade === undefined ? db.prepare(gradeSql) : db.prepare(gradeSql).bind(grade)
  const [n, t, c, s, m] = await db.batch<{ n: number; subject: string; mode: string }>([
    db.prepare('SELECT COUNT(*) n FROM ifp'),
    db.prepare('SELECT COUNT(DISTINCT topic) n FROM ifp_topic'),
    db.prepare('SELECT COALESCE(SUM(json_array_length(modes)), 0) n FROM ifp'),
    subjectQ,
    db.prepare('SELECT m.value mode, COUNT(*) n FROM ifp i, json_each(i.modes) m GROUP BY m.value'),
  ])
  const plays = new Map(m!.results.map((r) => [r.mode, r.n]))
  const per = new Map(s!.results.map((r) => [r.subject, r.n]))
  return {
    ifps: n!.results[0]!.n,
    topics: t!.results[0]!.n,
    plays: c!.results[0]!.n,
    subjects: Object.entries(SUBJECTS).map(([id, x]) => ({ id, name: x.name, curriculum: x.map, ifps: per.get(id) ?? 0 })),
    modes: Object.entries(MODES).map(([id, x]) => ({ id, ...x, ifps: plays.get(id) ?? 0 })),
  }
}
