/** Finds or creates the D1 database, then writes its id into wrangler.jsonc. Used by the workflows only. */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const NAME = process.env.D1_NAME ?? 'pusat-ifp'
const wrangler = (...a: string[]) => execFileSync('pnpm', ['exec', 'wrangler', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
const find = () => {
  const text = wrangler('d1', 'list', '--json')
  return (JSON.parse(text.slice(text.indexOf('['))) as { name: string; uuid: string }[]).find((d) => d.name === NAME)?.uuid
}
let id = find()
if (!id) { wrangler('d1', 'create', NAME, '--location', 'apac'); id = find() }
if (!id) throw new Error('D1 database not found after creating it')
writeFileSync('wrangler.jsonc', readFileSync('wrangler.jsonc', 'utf8').replace(/("database_id":\s*")[^"]*"/, `$1${id}"`).replace(/("database_name":\s*")[^"]*"/, `$1${NAME}"`))
console.log(`D1 ${NAME} is ready.`)
