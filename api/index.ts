import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { z } from 'zod'
import { MODES } from '../shared/modes.ts'
import { SUBJECT_KEYS } from '../shared/subjects.ts'
import { llms, mcp, urls } from './agent.ts'
import { curriculumPage, curriculumRows, listIfps, meta, oneIfp, oneTopic, sources } from './catalogue.ts'

type Env = { Bindings: { DB: D1Database; ASSETS: Fetcher; COMMIT: string } }
const blank = <T extends z.ZodType>(t: T) => z.preprocess((v) => (v === '' ? undefined : v), t.optional())
const Query = z.object({
  subject: blank(z.enum(SUBJECT_KEYS)),
  level: blank(z.enum(['fondasi', 'sd', 'smp', 'lanjut'])),
  grade: blank(z.coerce.number().int().min(0).max(12)),
  mode: blank(z.enum(Object.keys(MODES) as [string, ...string[]])),
  topic: blank(z.string().max(60)),
  q: blank(z.string().trim().max(80)),
  page: blank(z.coerce.number().int().min(1).max(100)),
  per: blank(z.coerce.number().int().min(1).max(48)),
})

const app = new Hono<Env>()
// Public, read-only data. Pusat Modul and other sites may read it from the browser.
app.use('/api/*', cors({ origin: '*', allowMethods: ['GET'] }))
app.use('/api/*', async (c, next) => {
  await next()
  if (c.res.ok) c.header('Cache-Control', 'public, max-age=300')
})
const missing = { message: 'Data ini tidak ada.' }

app.get('/api/v1/meta', async (c) => {
  const grade = c.req.query('grade')
  const n = grade === undefined || grade === '' ? undefined : Number(grade)
  return c.json({ ...(await meta(c.env.DB, Number.isInteger(n) ? n : undefined)), commit: c.env.COMMIT || 'dev' })
})
app.get('/api/v1/ifp', async (c) => {
  const f = Query.safeParse(c.req.query())
  return f.success
    ? c.json(await listIfps(c.env.DB, { ...f.data, perPage: f.data.per }))
    : c.json({ message: 'Saringannya tidak dikenal.', issues: f.error.issues.map((i) => i.path.join('.')) }, 400)
})
app.get('/api/v1/ifp/:id', async (c) => {
  const id = c.req.param('id'),
    r = await oneIfp(c.env.DB, id)
  return r ? c.json({ ...r, urls: urls(new URL(c.req.url).origin, id, r.modes) }) : c.json(missing, 404)
})
app.get('/api/v1/topic/:code', async (c) => {
  const r = await oneTopic(c.env.DB, c.req.param('code'))
  return r ? c.json(r) : c.json(missing, 404)
})
app.get('/api/v1/curriculum', async (c) => c.json({ items: await curriculumRows(c.env.DB) }))
app.get('/api/v1/curriculum/:id', async (c) => {
  const r = await curriculumPage(c.env.DB, c.req.param('id'))
  return r ? c.json(r) : c.json(missing, 404)
})
app.get('/api/v1/sources', async (c) => c.json({ items: await sources(c.env.DB) }))

app.get('/llms.txt', async (c) => c.text(llms(new URL(c.req.url).origin, await meta(c.env.DB))))
app.use(
  '/mcp',
  cors({ origin: '*', allowMethods: ['POST'], allowHeaders: ['Content-Type', 'Accept', 'Mcp-Protocol-Version', 'Mcp-Session-Id', 'Authorization'] }),
)
app.post('/mcp', async (c) => {
  const body = await c.req.json().catch(() => undefined)
  if (body === undefined) return c.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Invalid JSON.' } }, 400)
  const r = await mcp(body, c.env.DB, new URL(c.req.url).origin)
  return r ? c.json(r) : c.body(null, 202)
})
app.all('/mcp', (c) => c.text('Send JSON-RPC with POST.', 405, { Allow: 'POST' }))

// Right after a deploy an old page can ask for a file that is gone. Answer 404 instead of the HTML page.
const fileOr404 = async (c: { env: Env['Bindings']; req: { raw: Request }; text: (t: string, s: 404) => Response }) => {
  const r = await c.env.ASSETS.fetch(c.req.raw)
  return r.headers.get('Content-Type')?.startsWith('text/html') ? c.text('Not found', 404) : r
}
app.get('/assets/*', (c) => fileOr404(c))
app.get('/media/*', (c) => fileOr404(c))
app.notFound((c) => c.json({ message: 'Alamat ini tidak ada.' }, 404))
app.onError((e, c) => {
  console.error(e)
  return c.json({ message: 'Data belum bisa dimuat. Coba lagi sebentar lagi.' }, 500)
})
export default app
