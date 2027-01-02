/**
 * One command for a fresh clone: pages, API and local D1.
 * The Cloudflare Vite plugin 2 no longer reads wrangler.jsonc and would change
 * `pnpm build` and `wrangler deploy`, so this starts Vite and wrangler together.
 */
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'

mkdirSync('dist/media', { recursive: true })
if (existsSync('web/public')) cpSync('web/public', 'dist', { recursive: true })
if (!existsSync('dist/index.html')) writeFileSync('dist/index.html', '<!doctype html><html><body>Pusat IFP</body></html>')

const run = (cmd: string, args: string[]) => spawn(cmd, args, { stdio: 'inherit', env: process.env })
const api = run('pnpm', ['exec', 'wrangler', 'dev', '--local', '--port', '8787', '--ip', '127.0.0.1', '--show-interactive-dev-session', 'false'])
const pages = run('pnpm', ['exec', 'vite', '--host', '127.0.0.1', '--port', '5173'])

const stop = (code = 0) => {
  api.kill('SIGTERM')
  pages.kill('SIGTERM')
  process.exit(code)
}
process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))
api.on('exit', (code) => stop(code ?? 1))
pages.on('exit', (code) => stop(code ?? 1))
