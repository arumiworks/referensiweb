/** pnpm visuals | visuals:index | visuals:prompt <id>, and `publish` during a build. */
import { writeFileSync } from 'node:fs'
import { readContent } from './content.ts'
import { checkDeliveries, indexOf, mainFile, promptOf, publish, readTasks } from './visuals.ts'

const { ifps } = readContent(), { tasks, errors } = readTasks(ifps), cmd = process.argv[2]
const all = [...errors, ...await checkDeliveries(tasks)]
if (all.length) { console.error(all.join('\n')); process.exit(1) }
if (cmd === 'publish') await publish(tasks)
else if (cmd === 'index') writeFileSync('visuals/INDEX.md', indexOf(tasks, ifps))
else if (cmd === 'prompt') { const t = tasks.find((x) => x.id === process.argv[3]); console.log(t ? promptOf(t, ifps) : `No task ${process.argv[3]}`) }
else console.log(`${tasks.length} tasks, ${tasks.filter((t) => mainFile(t)).length} delivered, all valid`)
