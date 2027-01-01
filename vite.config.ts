import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readContent } from './scripts/content.ts'
import { gameArt, readTasks } from './scripts/visuals.ts'

// `pnpm dev` starts only the pages. Run `pnpm exec wrangler dev` beside it for the API.
export default defineConfig({
  publicDir: 'web/public',
  plugins: [react(), tailwindcss()],
  // Read by web/lib/game-art.ts. `publish` has already put the files in web/public/media.
  define: { __GAME_ART__: JSON.stringify(gameArt(readTasks(readContent().ifps).tasks)) },
  server: { proxy: { '/api': 'http://127.0.0.1:8787', '/llms.txt': 'http://127.0.0.1:8787', '/mcp': 'http://127.0.0.1:8787' } },
})
