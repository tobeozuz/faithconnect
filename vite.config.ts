import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build` makes the normal site (clean URLs, for Vercel).
// `npm run build:single` makes one self-contained HTML file with #links.
export default defineConfig(({ mode }) => {
  const single = mode === 'single'
  return {
    plugins: [react(), tailwindcss(), ...(single ? [viteSingleFile()] : [])],
    define: { __HASH_ROUTES__: JSON.stringify(single) },
    build: {
      outDir: single ? 'dist-single' : 'dist',
      target: ['chrome123', 'safari17.5', 'firefox120'],
      cssTarget: ['chrome123', 'safari17.5', 'firefox120'],
    },
  }
})
