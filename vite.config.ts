import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readContent } from './scripts/content.ts'
import { proIcons } from './scripts/icons-pro.ts'
import { gameArt, readTasks } from './scripts/visuals.ts'

// `pnpm dev` starts the pages here and the API with wrangler. See scripts/dev.ts.
export default defineConfig({
  publicDir: 'web/public',
  plugins: [react(), tailwindcss(), proIcons()],
  // Read by web/lib/game-art.ts. `publish` has already put the files in web/public/media.
  define: { __GAME_ART__: JSON.stringify(gameArt(readTasks(readContent().ifps).tasks)) },
  // Media is published into web/public after Vite may already be watching, so the Worker serves those files.
  server: {
    proxy: { '/api': 'http://127.0.0.1:8787', '/llms.txt': 'http://127.0.0.1:8787', '/mcp': 'http://127.0.0.1:8787', '/media': 'http://127.0.0.1:8787' },
  },
})
