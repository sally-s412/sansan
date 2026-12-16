/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'

/**
 * Sinh /sw.js khi build: precache toàn bộ app shell (HTML, JS/CSS chunk, font, icon, manifest).
 * VERSION = hash của danh sách + nội dung tệp, nên mỗi lần deploy đổi nội dung sẽ có cache mới.
 */
function serviceWorker(): Plugin {
  return {
    name: 'sansan-sw',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map') && !f.endsWith('.woff') && f !== 'sw.js')
      const statics = ['index.html', 'manifest.webmanifest', 'favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']
      const precache = [...new Set([...files, ...statics])].map((f) => '/' + f.replace(/^\//, '')).sort()
      const hash = createHash('sha256')
      for (const f of files.sort()) {
        const item = bundle[f]!
        hash.update(f)
        hash.update(item.type === 'chunk' ? item.code : typeof item.source === 'string' ? item.source : Buffer.from(item.source))
      }
      const version = hash.digest('hex').slice(0, 12)
      const tpl = readFileSync(new URL('./src/sw-template.js', import.meta.url), 'utf8')
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: tpl.replace('__VERSION__', version).replace('__PRECACHE__', JSON.stringify(precache, null, 0)) })
    },
  }
}

// base '/' + BrowserRouter: host tĩnh cần rewrite mọi đường dẫn về index.html (xem README).
export default defineConfig({
  base: '/',
  plugins: [react(), serviceWorker()],
  build: { target: ['es2020', 'safari14', 'chrome90'], cssTarget: ['safari14'] },
  test: { environment: 'node', include: ['src/**/*.test.ts', 'api/**/*.test.ts'] },
})
