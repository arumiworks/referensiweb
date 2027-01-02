import { env } from 'cloudflare:test'
import { describe, expect, it } from 'vitest'
import app from '../api/index.ts'

const get = async (path: string) => {
  const r = await app.request(`https://ifp.test${path}`, {}, env as never)
  const type = r.headers.get('Content-Type') ?? ''
  return { status: r.status, headers: r.headers, body: (type.includes('json') ? await r.json() : type.startsWith('image/') ? null : await r.text()) as any }
}
const rpc = async (method: string, params?: unknown) => {
  const r = await app.request('https://ifp.test/mcp', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }, env as never)
  return (await r.json()) as any
}

describe('catalogue', () => {
  it('lists, pages and counts', async () => {
    const a = await get('/api/v1/ifp'),
      b = await get('/api/v1/ifp?page=2')
    expect(a.body.total).toBeGreaterThan(200)
    expect(a.body.items).toHaveLength(24)
    expect(a.body.items[0].id).not.toBe(b.body.items[0].id)
    expect(a.headers.get('Access-Control-Allow-Origin')).toBe('*')
    expect((await get('/api/v1/ifp?per=8')).body.items).toHaveLength(8)
    expect((await get('/api/v1/ifp?per=49')).status).toBe(400)
  })
  it('combines filters', async () => {
    const { body } = await get('/api/v1/ifp?subject=matematika&grade=4&mode=quiz&q=pecahan')
    expect(body.total).toBeGreaterThan(0)
    for (const i of body.items) {
      expect(i.subject).toBe('matematika')
      expect(i.grades).toContain(4)
      expect(i.modes).toContain('quiz')
    }
  })
  it('treats wildcard characters as text', async () => {
    expect((await get('/api/v1/ifp?q=%25')).body.total).toBeLessThan(5)
    expect((await get("/api/v1/ifp?q=' OR 1=1")).body.total).toBe(0)
  })
  it('rejects unknown filters and ids', async () => {
    expect((await get('/api/v1/ifp?subject=sihir')).status).toBe(400)
    expect((await get('/api/v1/ifp/tidak-ada')).status).toBe(404)
    expect((await get('/api/v1/curriculum/mtk-0')).status).toBe(404)
  })
  it('gives goals, outcomes and play addresses', async () => {
    const { body } = await get('/api/v1/ifp/pecahan-martabak')
    expect(body.topics[0].goals.length).toBeGreaterThan(0)
    expect(body.outcomes.length).toBeGreaterThan(0)
    expect(body.urls.play[0].embed).toBe('https://ifp.test/main/pecahan-martabak/tug?sematan=1')
    expect(body.modes).toContain('lab')
  })
  it('uses the same curriculum ids as Pusat Modul', async () => {
    const { body } = await get('/api/v1/curriculum/mtk-4')
    expect(body.moduleUrl).toBe('https://pusat-modul.sigrakapp.workers.dev/peta/mtk-4')
    expect(body.topics.some((t: any) => t.ifps.length)).toBe(true)
    const one = await get(`/api/v1/topic/${body.topics.find((t: any) => t.ifps.length).code}`)
    expect(one.body.ifps.length).toBeGreaterThan(0)
  })
  it('counts curriculum rows once per topic', async () => {
    const rows = (await get('/api/v1/curriculum')).body.items
    expect(rows.length).toBeGreaterThan(50)
    for (const r of rows) {
      expect(r.linked).toBeLessThanOrEqual(r.topics)
      expect(r.levels.length).toBeGreaterThan(0)
    }
  })
  it('lists the eight sources', async () => {
    expect((await get('/api/v1/sources')).body.items).toHaveLength(8)
  })
  it('shows the commit of this deploy', async () => {
    expect((await get('/api/v1/meta')).body.commit).toBe('dev')
  })
})
describe('files', () => {
  it('answers 404 for a missing media file and keeps an existing one', async () => {
    const missing = await get('/media/does-not-exist.webp')
    expect(missing.status).toBe(404)
    expect(String(missing.body)).not.toMatch(/<html/i)
    const found = await get('/media/check.webp')
    expect(found.status).toBe(200)
    expect(found.headers.get('Content-Type') ?? '').toMatch(/^image\//)
  })
})
describe('agents', () => {
  it('serves llms.txt with absolute addresses', async () => {
    const r = await get('/llms.txt')
    expect(r.body).toContain('https://ifp.test/mcp')
  })
  it('speaks MCP', async () => {
    expect((await rpc('initialize', { protocolVersion: '2025-06-18' })).result.protocolVersion).toBe('2025-06-18')
    const tools = (await rpc('tools/list')).result.tools
    expect(tools.map((t: any) => t.name)).toContain('search_ifp')
    expect(tools[0].inputSchema.type).toBe('object')
    const r = await rpc('tools/call', { name: 'search_ifp', arguments: { q: 'pecahan' } })
    expect(JSON.parse(r.result.content[0].text).items[0].urls.page).toMatch(/^https:\/\/ifp\.test\/ifp\//)
    expect((await rpc('tools/call', { name: 'get_ifp', arguments: {} })).result.isError).toBe(true)
    expect((await rpc('tools/call', { name: 'toString' })).error.code).toBe(-32602)
    expect((await rpc('hapus')).error.code).toBe(-32601)
  })
  it('stays quiet on notifications and refuses GET', async () => {
    const n = await app.request('https://ifp.test/mcp', { method: 'POST', body: '{"jsonrpc":"2.0","method":"notifications/initialized"}' }, env as never)
    expect(n.status).toBe(202)
    expect((await get('/mcp')).status).toBe(405)
  })
})
