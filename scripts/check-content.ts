import { modesOf } from '../shared/modes.ts'
import { readContent } from './content.ts'

const c = readContent()
if (c.errors.length) {
  console.error(c.errors.join('\n'))
  console.error(`\n${c.errors.length} problems.`)
  process.exit(1)
}
const linked = new Set(c.ifps.flatMap((i) => i.topics))
const items = c.sources.flatMap((s) => s.items)
console.log(`${c.ifps.length} IFPs, ${c.ifps.reduce((n, i) => n + modesOf(i).length, 0)} playable combinations, ${linked.size} curriculum topics linked.`)
console.log(
  `${items.length} source listings: ${items.filter((s) => s.fit === 'same').length} same, ${items.filter((s) => s.fit === 'topic').length} topic only, ${items.filter((s) => s.fit === 'none').length} not covered.`,
)
