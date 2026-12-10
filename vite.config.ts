/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base '/' + BrowserRouter: host tĩnh cần rewrite mọi đường dẫn về index.html (xem README).
export default defineConfig({
  base: '/',
  plugins: [react()],
  build: { target: ['es2020', 'safari14', 'chrome90'], cssTarget: ['safari14'] },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})
