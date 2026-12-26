import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin'
import { defineConfig } from 'vitest/config'
import { readContent } from './scripts/content.ts'
import { buildSql } from './scripts/sql.ts'

export default defineConfig(async () => ({
  test: {
    projects: [
      {
        plugins: [cloudflareTest({ remoteBindings: false, wrangler: { configPath: './wrangler.jsonc' }, miniflare: { bindings: { TEST_MIGRATIONS: await readD1Migrations('migrations'), TEST_SYNC: buildSql(readContent()) } } })],
        test: { name: 'api', include: ['tests/api.test.ts'], setupFiles: ['tests/setup-api.ts'] },
      },
      { test: { name: 'content', include: ['tests/content.test.ts', 'tests/games.test.ts', 'tests/visuals.test.ts'] } },
      { test: { name: 'web', environment: 'jsdom', include: ['tests/web.test.tsx'] } },
    ],
  },
}))
