import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const fail = (msg: string) => {
  console.error(msg)
  process.exitCode = 1
}
const agents = readFileSync('AGENTS.md', 'utf8').split('\n')
if (agents.length > 80) fail(`AGENTS.md has ${agents.length} lines, at most 80.`)

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? files(path) : [path]
  })
for (const file of ['README.md', 'AGENTS.md', 'DESIGN.md', ...files('docs'), ...files('.claude')]) {
  if (!file.endsWith('.md')) continue
  const text = readFileSync(file, 'utf8')
  if (file.startsWith('.claude/') && /Carbon|ifp-design-system/.test(text)) fail(`${file} still names Carbon or ifp-design-system.md.`)
  for (const m of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const href = m[1]!.split('#')[0]!
    if (!href || /^(https?:|mailto:)/.test(href)) continue
    const target = resolve(dirname(file), href)
    if (!existsSync(target)) fail(`${file} links to missing ${href}`)
  }
}
if (!process.exitCode) console.log('Documents look consistent.')
