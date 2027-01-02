import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin'
import { defineConfig } from 'vitest/config'
import { readContent } from './scripts/content.ts'
import { proIcons } from './scripts/icons-pro.ts'
import { buildSql } from './scripts/sql.ts'

// The Worker assets binding reads dist/. Tests run before the pages build.
mkdirSync('dist/media', { recursive: true })
if (!existsSync('dist/index.html')) writeFileSync('dist/index.html', '<!doctype html><html><body>Pusat IFP</body></html>')
copyFileSync('web/public/stills/cell.webp', 'dist/media/check.webp')

export default defineConfig(async () => ({
  test: {
    projects: [
      {
        plugins: [
          cloudflareTest({
            remoteBindings: false,
            wrangler: { configPath: './wrangler.jsonc' },
            miniflare: { bindings: { TEST_MIGRATIONS: await readD1Migrations('migrations'), TEST_SYNC: buildSql(readContent()) } },
          }),
        ],
        test: { name: 'api', include: ['tests/api.test.ts'], setupFiles: ['tests/setup-api.ts'] },
      },
      {
        plugins: [proIcons()],
        test: {
          name: 'content',
          include: ['tests/content.test.ts', 'tests/games.test.ts', 'tests/icons.test.ts', 'tests/visuals.test.ts', 'tests/teacher-questions.test.ts'],
        },
      },
      { plugins: [proIcons()], test: { name: 'web', environment: 'jsdom', include: ['tests/web.test.tsx', 'tests/blocks.test.tsx'] } },
    ],
  },
}))
