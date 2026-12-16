// Tạo icon PNG cho PWA từ SVG (chạy tay khi đổi logo): node scripts/make-icons.mjs
// Cần Playwright + Chromium (có sẵn trong môi trường phát triển). Kết quả được commit vào public/icons.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? 'playwright')

const mark = (s) => `
  <rect x="${12 * s}" y="${18 * s}" width="${40 * s}" height="${28 * s}" rx="${5 * s}" fill="none" stroke="#F6F4EF" stroke-width="${4 * s}"/>
  <circle cx="${46 * s}" cy="${14 * s}" r="${5 * s}" fill="#4B74E6"/>
  <path d="M${22 * s} ${38 * s}h${20 * s}M${22 * s} ${30 * s}h${12 * s}" stroke="#5FD0C0" stroke-width="${4 * s}" stroke-linecap="round"/>`
// any: bo góc; full: tràn viền (apple-touch, maskable — hệ điều hành tự bo); safe: thu nhỏ vào vùng an toàn 80%.
const svg = (size, kind) => {
  const s = size / 64
  const inner = kind === 'maskable' ? `<g transform="translate(${size * 0.15} ${size * 0.15}) scale(0.7)">${mark(s)}</g>` : kind === 'apple' ? `<g transform="translate(${size * 0.08} ${size * 0.08}) scale(0.84)">${mark(s)}</g>` : mark(s)
  const bg = kind === 'any' ? `<rect width="${size}" height="${size}" rx="${14 * s}" fill="#101C33"/>` : `<rect width="${size}" height="${size}" fill="#101C33"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${bg}${inner}</svg>`
}
const out = [['icon-192.png', 192, 'any'], ['icon-512.png', 512, 'any'], ['icon-maskable-512.png', 512, 'maskable'], ['apple-touch-icon.png', 180, 'apple']]
const browser = await chromium.launch()
const page = await browser.newPage()
for (const [name, size, kind] of out) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg(size, kind)}</body></html>`)
  writeFileSync(new URL(`../public/icons/${name}`, import.meta.url), await page.screenshot({ omitBackground: kind === 'any', clip: { x: 0, y: 0, width: size, height: size } }))
  console.log('wrote', name)
}
writeFileSync(new URL('../public/favicon.svg', import.meta.url), svg(64, 'any').replace(/ width="64" height="64"/, ''))
await browser.close()
