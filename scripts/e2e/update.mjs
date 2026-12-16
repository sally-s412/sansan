// Kiểm tra luồng "Có phiên bản mới": SW mới chờ, banner chỉ hiện khi không có bài đang tính giờ, bấm Cập nhật thì tải lại.
// Chạy sau `npm run build` + `vite preview` (cổng 4173). Script tạm sửa dist/sw.js để giả lập bản deploy mới rồi khôi phục.
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? 'playwright')
const BASE = process.argv[2] ?? 'http://localhost:4173'
const SW = new URL('../../dist/sw.js', import.meta.url)
const original = readFileSync(SW, 'utf8')
const res = []
const check = (n, ok) => { res.push(`${ok ? 'PASS' : 'FAIL'} ${n}`) }
const b = await chromium.launch()
try {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } })
  const page = await ctx.newPage()
  await page.goto(BASE + '/on-thi/thi-thu', { waitUntil: 'networkidle' })
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click()
  await page.waitForURL('**/phong-thi')
  writeFileSync(SW, original.replace(/const VERSION = '([a-f0-9]+)'/, "const VERSION = '$1x'"))
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update() })
  await page.waitForTimeout(2500)
  check('đang thi: không hiện banner cập nhật', (await page.locator('.update-banner').count()) === 0)
  await page.getByRole('button', { name: 'Nộp bài' }).first().click()
  await page.locator('dialog.x-sheet').getByRole('button', { name: 'Nộp bài' }).click()
  await page.waitForURL('**/ket-qua/**')
  await page.waitForSelector('.update-banner', { timeout: 5000 }).catch(() => {})
  check('sau khi nộp: hiện "Có phiên bản mới"', (await page.locator('.update-banner').count()) === 1)
  const nav = page.waitForEvent('load', { timeout: 8000 }).then(() => true).catch(() => false)
  await page.getByRole('button', { name: 'Cập nhật' }).click()
  check('bấm Cập nhật: tải lại trang', await nav)
  const v = await page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('sansan-') && k !== 'sansan-runtime'))
  check('chỉ còn cache phiên bản mới', v.length === 1 && v[0].endsWith('x'))
  const attempts = await page.evaluate(async () => {
    const db = await new Promise((r) => { const q = indexedDB.open('sansan-studio'); q.onsuccess = () => r(q.result) })
    const s = db.objectStoreNames[0]; const v = await new Promise((r) => { const q = db.transaction(s).objectStore(s).get('app-data'); q.onsuccess = () => r(q.result) })
    return v.examPrep.attempts.length
  })
  check('dữ liệu giữ nguyên sau cập nhật', attempts === 1)
} finally { writeFileSync(SW, original); await b.close() }
console.log(res.join('\n'))
process.exit(res.some((r) => r.startsWith('FAIL')) ? 1 : 0)
