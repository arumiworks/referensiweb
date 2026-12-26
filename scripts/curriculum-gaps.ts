/** Topics that no IFP covers yet. Usage: pnpm curriculum:gaps [subject code] [grade] */
import { readContent } from './content.ts'

const { ifps, curriculum } = readContent()
const [code, grade] = process.argv.slice(2)
const used = new Set(ifps.flatMap((i) => i.topics))
for (const c of curriculum) {
  const rows = c.topics.filter((t) => (!code || c.code === code.toUpperCase()) && (!grade || t.grade === Number(grade)))
  if (!rows.length) continue
  const open = rows.filter((t) => !used.has(t.code))
  console.log(`${c.code} ${c.levels.join('/')}: ${rows.length - open.length} of ${rows.length} covered`)
  if (code) for (const t of open) console.log(`  grade ${t.grade} sem ${t.semester}  ${t.code}  ${t.title}`)
}
