import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    // three.js alone is ~550 kB minified (~145 kB gzipped); that's expected.
    chunkSizeWarningLimit: 800,
  },
})
