/** Starts a new IFP file. Usage: pnpm content:new <id> <subject> <topic code> [more topic codes] */
import { existsSync, writeFileSync } from 'node:fs'
import { SUBJECTS } from '../shared/subjects.ts'
import { readContent } from './content.ts'

const [id, subject, ...codes] = process.argv.slice(2)
if (!id || !subject || !(subject in SUBJECTS))
  throw new Error(`Usage: pnpm content:new <id> <subject> <topic code>\nSubjects: ${Object.keys(SUBJECTS).join(', ')}`)
const path = `content/ifp/${id}.json`
if (existsSync(path)) throw new Error(`${path} already exists`)
const { topics } = readContent()
const found = codes.map((c) => {
  const t = topics.get(c)
  if (!t) throw new Error(`Unknown topic ${c}`)
  return t
})
writeFileSync(
  path,
  JSON.stringify(
    {
      $schema: '../schema.json',
      id,
      title: found[0]?.title ?? 'JUDUL',
      summary: 'SATU KALIMAT',
      subject,
      grades: [...new Set(found.map((t) => t.grade))].sort((a, b) => a - b),
      topics: codes,
      terms: [],
      questions: [],
      groups: [],
      sequences: [],
      status: 'draft',
    },
    null,
    2,
  ) + '\n',
)
console.log(
  `${path} created. Goals to cover:\n${found
    .flatMap((t) => t.goals)
    .map((g) => `- ${g}`)
    .join('\n')}`,
)
