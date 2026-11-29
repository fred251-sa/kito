import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The Vercel build: a plain static frontend in dist-vercel/. The Cloudflare
// plugin is left out on purpose — Vercel serves the pages from its CDN and runs
// the API as a single Function (api/index.ts), so no Worker bundle is produced.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { outDir: 'dist-vercel', emptyOutDir: true },
})
