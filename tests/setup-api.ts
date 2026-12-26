import { applyD1Migrations, env } from 'cloudflare:test'

const e = env as unknown as { DB: D1Database; TEST_MIGRATIONS: Parameters<typeof applyD1Migrations>[1]; TEST_SYNC: string[] }
await applyD1Migrations(e.DB, e.TEST_MIGRATIONS)
for (let i = 0; i < e.TEST_SYNC.length; i += 100) await e.DB.batch(e.TEST_SYNC.slice(i, i + 100).map((s) => e.DB.prepare(s)))
