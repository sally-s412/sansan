// Kiểm tỷ lệ tương phản WCAG của các cặp màu chính trong src/styles/tokens.css.
import { readFileSync } from 'node:fs'
const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8')
const block = (sel) => Object.fromEntries([...css.split(sel)[1].split('}')[0].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]))
const light = block(':root {'), dark = { ...light, ...block(":root[data-theme='dark'] {") }
const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] }
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
const pairs = [['ink', 'bg', 7], ['ink-2', 'bg', 4.5], ['ink-3', 'bg', 4.5], ['ink-3', 'surface', 4.5], ['ink-3', 'surface-2', 4.5], ['accent', 'bg', 4.5], ['accent', 'surface', 4.5], ['accent-strong', 'accent-soft', 4.5], ['on-accent', 'accent', 4.5], ['positive', 'surface', 4.5], ['positive', 'positive-soft', 4.5], ['review', 'review-soft', 4.5], ['danger', 'surface', 4.5], ['danger', 'danger-soft', 4.5], ['line-strong', 'surface', 1.5], ['pop-ink', 'pop-soft', 4.5], ['pop-ink', 'surface', 4.5], ['on-pop', 'pop', 4.5], ['accent-strong', 'surface', 4.5]]
let fail = 0
for (const [name, t] of [['light', light], ['dark', dark]]) for (const [fg, bg, min] of pairs) {
  const r = ratio(t[fg], t[bg]); const ok = r >= min; if (!ok) fail++
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name.padEnd(5)} ${fg} on ${bg}: ${r.toFixed(2)} (≥${min})`)
}
process.exit(fail ? 1 : 0)
