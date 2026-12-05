import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), {
    name: 'p1-editorial-catalogue',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source.endsWith('/data/p2Catalog') && !importer?.replaceAll('\\', '/').endsWith('/p1SharedCatalog.ts')) {
        return fileURLToPath(new URL('./src/data/p1SharedCatalog.ts', import.meta.url))
      }
    },
  }],
  build: { assetsDir: '_app' },
  resolve: { dedupe: ['react', 'react-dom', 'react-router-dom', 'react-router'] },
  server: {
    fs: { allow: [fileURLToPath(new URL('.', import.meta.url)), fileURLToPath(new URL('../prototype-2', import.meta.url))] },
    proxy: { '/socket.io': { target: 'http://127.0.0.1:3102', ws: true } },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
