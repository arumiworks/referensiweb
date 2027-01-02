import { z } from 'zod'
import { MODES } from '../shared/modes.ts'
import { SUBJECT_KEYS } from '../shared/subjects.ts'
import { curriculumPage, curriculumRows, listIfps, oneIfp, oneTopic } from './catalogue.ts'

/** Adds the addresses an agent needs to hand an IFP to a teacher or to another site. */
export const urls = (origin: string, id: string, modes: readonly string[]) => ({
  page: `${origin}/ifp/${id}`,
  play: modes.map((m) => ({
    mode: m,
    name: MODES[m as keyof typeof MODES].name,
    url: `${origin}/main/${id}/${m}`,
    embed: `${origin}/main/${id}/${m}?sematan=1`,
  })),
})

const MODE_KEYS = Object.keys(MODES) as [string, ...string[]]
const tool = <S extends z.ZodObject>(description: string, input: S, run: (a: z.infer<S>, db: D1Database, origin: string) => Promise<unknown>) => ({
  description,
  input,
  run,
})
const TOOLS = {
  search_ifp: tool(
    'Search the IFP (interactive flat panel media) catalogue. All filters are optional and combined with AND. Text is in Indonesian.',
    z.object({
      q: z.string().max(80).optional().describe('Words from the title, summary, terms or curriculum topic, in Indonesian'),
      subject: z.enum(SUBJECT_KEYS).optional(),
      grade: z.number().int().min(0).max(12).optional().describe('0 is preschool, 1 to 6 is SD/MI, 7 to 9 is SMP/MTs'),
      mode: z.enum(MODE_KEYS).optional().describe('A way to play'),
      topic: z.string().max(60).optional().describe('Curriculum topic code, for example SIGRAK-SD-2026-R1-MTK-K4-01'),
      page: z.number().int().min(1).max(100).optional(),
    }),
    async (a, db, origin) => {
      const r = await listIfps(db, a)
      return { ...r, items: r.items.map(({ preview: _, ...i }) => ({ ...i, urls: urls(origin, i.id, i.modes) })) }
    },
  ),
  get_ifp: tool(
    'Read one IFP in full: terms, questions (the first option is the right one), groups, sequences, linked topics with learning goals (TP), outcomes (CP) and play addresses.',
    z.object({ id: z.string().max(80) }),
    async (a, db, origin) => {
      const r = await oneIfp(db, a.id)
      return r && { ...r, related: r.related.map((x) => x.id), urls: urls(origin, a.id, r.modes) }
    },
  ),
  list_curriculum: tool('List every subject and grade with the number of topics and how many already have an IFP.', z.object({}), (_, db) =>
    curriculumRows(db),
  ),
  get_curriculum: tool(
    'Read the topics of one subject and grade in teaching order (ATP), with goals, outcomes and linked IFPs. The id matches Pusat Modul /peta/<id>.',
    z.object({
      id: z
        .string()
        .regex(/^[a-z]+-[1-9]$/)
        .describe('For example mtk-4'),
    }),
    (a, db) => curriculumPage(db, a.id),
  ),
  get_topic: tool('Read one curriculum topic and the IFPs that cover it.', z.object({ code: z.string().max(60) }), (a, db) => oneTopic(db, a.code)),
}

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> }
const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26']
/** A stateless, read-only MCP server: one JSON-RPC message in, one out. Returns null for notifications. */
export async function mcp(body: unknown, db: D1Database, origin: string) {
  const m = body as Rpc
  const fail = (code: number, message: string) => ({ jsonrpc: '2.0', id: m?.id ?? null, error: { code, message } })
  if (typeof m !== 'object' || m === null || Array.isArray(m) || m.jsonrpc !== '2.0' || typeof m.method !== 'string')
    return fail(-32600, 'Send one JSON-RPC 2.0 message.')
  if (m.id === undefined) return null
  const ok = (result: unknown) => ({ jsonrpc: '2.0', id: m.id, result })
  if (m.method === 'ping') return ok({})
  if (m.method === 'initialize') {
    const asked = String(m.params?.protocolVersion ?? '')
    return ok({
      protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
      capabilities: { tools: {} },
      serverInfo: { name: 'pusat-ifp', version: '1' },
      instructions:
        'Read-only catalogue of interactive classroom media for Indonesian SD/MI and SMP/MTs. Start with search_ifp, or get_curriculum when you know the subject and grade.',
    })
  }
  if (m.method === 'tools/list')
    return ok({
      tools: Object.entries(TOOLS).map(([name, t]) => ({
        name,
        description: t.description,
        inputSchema: z.toJSONSchema(t.input, { io: 'input' }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      })),
    })
  if (m.method === 'tools/call') {
    const name = String(m.params?.name)
    if (!Object.hasOwn(TOOLS, name)) return fail(-32602, 'Unknown tool.')
    const t = TOOLS[name as keyof typeof TOOLS]
    const a = t.input.safeParse(m.params?.arguments ?? {})
    const text = (v: unknown, isError = false) =>
      ok({ content: [{ type: 'text', text: typeof v === 'string' ? v : JSON.stringify(v) }], ...(isError ? { isError } : {}) })
    if (!a.success) return text(z.prettifyError(a.error), true)
    const r = await t.run(a.data as never, db, origin)
    return r ? text(r) : text('Not found.', true)
  }
  return fail(-32601, 'Unknown method.')
}

export const llms = (o: string, n: { ifps: number; topics: number }) => `# Pusat IFP

> ${n.ifps} interactive media for classroom touch panels (IFP) in Indonesian SD/MI and SMP/MTs. ${n.topics} national curriculum topics are linked. Everything here is read-only and needs no key.

An IFP is one topic pack. Its ways to play ("modes") come from its content. Codes such as SIGRAK-SD-2026-R1-MTK-K4-01 are curriculum topics, and ids such as mtk-4 are the same as in Pusat Modul (/peta/mtk-4). \`status: draft\` means that no teacher has reviewed the content yet. Say so when you recommend it.

## For agents

- MCP server (streamable HTTP, no session): ${o}/mcp
- Search: ${o}/api/v1/ifp?q=pecahan&grade=4&subject=matematika&mode=quiz&page=1
- One IFP: ${o}/api/v1/ifp/{id}
- IFPs for a topic: ${o}/api/v1/topic/{code}
- Subjects and grades: ${o}/api/v1/curriculum
- Topics of one subject and grade: ${o}/api/v1/curriculum/{subject}-{grade}
- Subjects, modes and totals: ${o}/api/v1/meta
- What the reference sites offer and what covers it: ${o}/api/v1/sources

## Showing an IFP on another site

Use an iframe: \`<iframe src="${o}/main/{id}/{mode}?sematan=1" allow="fullscreen" title="..."></iframe>\`. Take the modes from the IFP itself.
`
