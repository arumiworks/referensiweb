import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// `pnpm dev` starts only the pages. Run `pnpm exec wrangler dev` beside it for the API.
export default defineConfig({
  publicDir: 'web/public',
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': 'http://127.0.0.1:8787', '/llms.txt': 'http://127.0.0.1:8787', '/mcp': 'http://127.0.0.1:8787' } },
})
