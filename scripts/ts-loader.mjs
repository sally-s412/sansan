// Cho phép Node (>=22.18) import trực tiếp module TypeScript thuần trong src/ không cần build.
import { registerHooks } from 'node:module'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && context.parentURL && !/\.(ts|tsx|js|mjs|json)$/i.test(specifier)) {
      const url = new URL(specifier + '.ts', context.parentURL)
      if (existsSync(fileURLToPath(url))) return next(url.href, context)
      const idx = new URL(specifier + '/index.ts', context.parentURL)
      if (existsSync(fileURLToPath(idx))) return next(idx.href, context)
    }
    return next(specifier, context)
  },
})
