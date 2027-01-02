/**
 * node scripts/check-live.ts <address> <commit>
 * Waits up to a minute for that commit, then opens the home page, one detail page,
 * one file under /assets/, and every media and game picture. After the commit appears,
 * those files can 404 for a short time. Retry for up to a minute. Prints what failed and exits 1.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const [origin, commit] = process.argv.slice(2)
if (!origin || !commit) {
  console.error('Usage: node scripts/check-live.ts <address> <commit>')
  process.exit(1)
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const get = async (path: string) => {
  const url = path.startsWith('http') ? path : `${origin.replace(/\/$/, '')}${path}`
  const r = await fetch(url, {
    headers: { 'User-Agent': 'pusat-ifp-check-live' },
    redirect: 'follow',
    cache: 'no-store',
  })
  return { url, status: r.status, type: r.headers.get('Content-Type') ?? '', body: r }
}

const until = Date.now() + 60_000
let live = ''
while (Date.now() < until) {
  try {
    const r = await get('/api/v1/meta')
    if (r.status === 200 && r.type.includes('json')) {
      const body = (await r.body.json()) as { commit?: string }
      live = body.commit ?? ''
      if (live === commit) break
    }
  } catch {
    /* still switching */
  }
  await wait(2000)
}
if (live !== commit) {
  console.error(`/api/v1/meta commit is ${live || 'missing'}, expected ${commit}`)
  process.exit(1)
}

const folders = ['dist/media', 'web/public/media', 'dist/stills', 'web/public/stills'].filter((d) => existsSync(d))
const mediaPaths = () => {
  const seen = new Set<string>()
  for (const dir of folders) {
    const prefix = dir.endsWith('stills') ? '/stills/' : '/media/'
    for (const name of readdirSync(dir)) {
      if (name.startsWith('.')) continue
      seen.add(`${prefix}${name}`)
    }
  }
  return seen
}

const checkOnce = async () => {
  const failed: string[] = []
  const page = async (path: string) => {
    try {
      const r = await get(path)
      if (r.status !== 200 || !r.type.includes('text/html')) failed.push(`${path} ${r.status} ${r.type}`)
      return r
    } catch (e) {
      failed.push(`${path} ${(e as Error).message}`)
      return null
    }
  }

  const home = await page('/')
  await page('/ifp/siklus-air')

  let asset = ''
  if (home?.status === 200) {
    const html = await home.body.text()
    asset = html.match(/\/assets\/[^"' ]+/)?.[0] ?? ''
  }
  if (!asset && existsSync('dist/index.html')) asset = readFileSync('dist/index.html', 'utf8').match(/\/assets\/[^"' ]+/)?.[0] ?? ''
  if (!asset) failed.push('no file under /assets/ found on the home page')
  else {
    try {
      const r = await get(asset)
      if (r.status !== 200 || r.type.includes('text/html')) failed.push(`${asset} ${r.status} ${r.type}`)
    } catch (e) {
      failed.push(`${asset} ${(e as Error).message}`)
    }
  }

  const seen = mediaPaths()
  for (const path of seen) {
    try {
      const r = await get(path)
      const ok = r.status === 200 && !r.type.includes('text/html')
      if (!ok) failed.push(`${path} ${r.status} ${r.type}`)
    } catch (e) {
      failed.push(`${path} ${(e as Error).message}`)
    }
  }
  if (![...seen].some((p) => p.startsWith('/media/'))) failed.push('no media files found to check')
  return { failed, media: seen.size }
}

const readyUntil = Date.now() + 60_000
let last = await checkOnce()
while (last.failed.length && Date.now() < readyUntil) {
  await wait(2000)
  last = await checkOnce()
}

if (last.failed.length) {
  console.error(last.failed.join('\n'))
  process.exit(1)
}
console.log(`Live ${origin} at ${commit}: home, detail, assets and ${last.media} media files.`)
