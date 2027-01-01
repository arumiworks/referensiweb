/**
 * pnpm visuals                    check everything and print the state
 * pnpm visuals:index              rewrite INDEX.md and briefs/
 * pnpm visuals:prompt <id>        print one brief
 * pnpm visuals:install [id ...]   move results from inbox/ to out/, all of them without an id. --focus=top|bottom|left|right, --replace
 * pnpm visuals:sheet <id ...>     write visuals/.sheet/<id>.png to judge a delivery with
 * `publish` runs inside `pnpm dev` and `pnpm build`.
 */
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { readContent } from './content.ts'
import type { Task } from './visuals.ts'
import { briefOf, checkDeliveries, checkInbox, indexOf, publish, readTasks, statusOf, waiting } from './visuals.ts'
import type { Focus } from './visuals-install.ts'
import { FOCUS, install, sheet } from './visuals-install.ts'

const { ifps } = readContent(),
  { tasks, errors } = readTasks(ifps),
  [cmd = 'check', ...rest] = process.argv.slice(2)
const stop = (list: string[]) => {
  if (list.length) {
    console.error(list.join('\n'))
    process.exit(1)
  }
}
const named = () =>
  rest
    .filter((x) => !x.startsWith('--'))
    .map((id): Task => {
      const t = tasks.find((x) => x.id === id)
      if (!t) stop([`No task ${id}`])
      return t!
    })
stop(errors)

const writeIndex = () => {
  rmSync('visuals/briefs', { recursive: true, force: true })
  mkdirSync('visuals/briefs')
  for (const t of tasks) writeFileSync(`visuals/briefs/${t.id}.md`, briefOf(t, ifps))
  writeFileSync('visuals/INDEX.md', indexOf(tasks, ifps))
}
/** A task that the owner wanted again is done now, so its `redo` and `missed` lines go. */
const settle = (t: Task) => {
  if (!t.redo && !t.missed) return
  const f = `visuals/tasks/${t.id}.json`,
    raw = JSON.parse(readFileSync(f, 'utf8')) as Record<string, unknown>
  delete raw.redo
  delete raw.missed
  delete t.redo
  delete t.missed
  writeFileSync(f, `${JSON.stringify(raw, null, 2)}\n`)
}

if (cmd === 'index') writeIndex()
else if (cmd === 'prompt')
  console.log(
    named()
      .map((t) => briefOf(t, ifps))
      .join('\n'),
  )
else if (cmd === 'install') {
  const focus = (rest.find((x) => x.startsWith('--focus='))?.slice(8) ?? 'centre') as Focus,
    bad: string[] = []
  if (!FOCUS.includes(focus)) stop([`--focus is one of ${FOCUS.join(', ')}`])
  const list = named().length ? named() : waiting(tasks)
  if (!list.length) console.log('Nothing is waiting in visuals/inbox.')
  for (const t of list)
    try {
      await install(t, { focus, replace: rest.includes('--replace') })
      settle(t)
      console.log(`${t.id}: installed${t.kind === 'model' ? '' : `, look at ${await sheet(t, tasks, ifps).catch((e: Error) => `the file (${e.message})`)}`}`)
    } catch (e) {
      bad.push(`${t.id}: not installed\n${(e as Error).message}`)
    }
  writeIndex()
  stop(bad)
} else if (cmd === 'sheet') for (const t of named()) console.log(await sheet(t, tasks, ifps))
else {
  stop(await checkDeliveries(tasks))
  if (cmd === 'publish') await publish(tasks)
  else {
    const state = statusOf(tasks)
    console.log(state)
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Visuals\n\n${state}\n`)
    stop(checkInbox(tasks))
  }
}
