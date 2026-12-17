// E2E QA cho SanSan (Playwright). Chạy: npm run build && npx vite preview --port 4173 & node scripts/e2e/qa.mjs [BASE] [OUTDIR]
// Kết quả: in JSON PASS/FAIL từng hạng mục và lưu ảnh chụp vào OUTDIR.
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium, webkit } = require(process.env.PLAYWRIGHT_PATH ?? 'playwright')
const BASE = process.argv[2] ?? 'http://localhost:4173'
const OUT = process.argv[3] ?? 'qa-shots'
mkdirSync(OUT, { recursive: true })
const results = []
const check = (name, ok, detail = '') => { results.push({ name, status: ok ? 'PASS' : 'FAIL', detail }); if (!ok) console.error('FAIL', name, detail) }

const ROUTES = ['/', '/hoc-vien', '/on-thi', '/on-thi/kien-thuc', '/on-thi/tieng-anh', '/on-thi/thi-thu', '/on-thi/vong-2', '/on-thi/thi-viet/W08', '/on-thi/phong-van', '/on-thi/nguon', '/on-thi/ho-so', '/ca-nhan', '/ca-nhan/cai-app', '/thuc-hanh', '/so-tay', '/cai-dat', '/lo-trinh', '/toa-soan', '/on-thi/on-lai', '/on-thi/thi-viet']
const WIDTHS = [[360, 780], [390, 844], [430, 932], [768, 1024], [1440, 900]]

const browser = await chromium.launch()

// 1) Mọi route × 5 kích thước × sáng/tối: không tràn ngang, không lỗi JS, có h1.
for (const theme of ['light', 'dark']) for (const [w, h] of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme })
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', (e) => errs.push(e.message))
  for (const r of ROUTES) {
    await page.goto(BASE + r, { waitUntil: 'networkidle' })
    await page.waitForTimeout(150)
    const info = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - window.innerWidth, h1: !!document.querySelector('h1'), nav: [...document.querySelectorAll('.bottom-nav a')].filter((a) => getComputedStyle(a).display !== 'none').length, theme: document.documentElement.dataset.theme }))
    check(`layout ${w}px ${theme} ${r}`, info.over <= 1 && info.h1 && info.theme === theme, JSON.stringify(info))
    if (w <= 900) check(`bottom-nav ≤5 ${w} ${r}`, info.nav > 0 && info.nav <= 5, String(info.nav))
    if ((w === 390 || w === 1440) && ['/', '/on-thi', '/on-thi/thi-thu', '/on-thi/vong-2', '/hoc-vien', '/ca-nhan', '/on-thi/kien-thuc'].includes(r)) await page.screenshot({ path: `${OUT}/${w}-${theme}${r.replace(/\//g, '_') || '_home'}.png` })
  }
  check(`no page errors ${w} ${theme}`, errs.length === 0, errs.join(' | '))
  await ctx.close()
}

// 2) Tap target ≥ 44px trên mobile cho nút/link chính.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await ctx.newPage()
  for (const r of ['/', '/on-thi', '/on-thi/thi-thu']) {
    await page.goto(BASE + r, { waitUntil: 'networkidle' })
    const small = await page.evaluate(() => [...document.querySelectorAll('.bottom-nav a, .btn:not(.btn-sm), .x-option, .icon-btn')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.height < 43.5) }).map((e) => e.textContent?.trim().slice(0, 30)))
    check(`tap targets ≥44px ${r}`, small.length === 0, small.join(', '))
  }
  await ctx.close()
}

// 3) Luồng thi thử mobile: vào phòng thi, chọn, đánh dấu, reload giữ trạng thái, bảng câu, nộp, kết quả.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', (e) => errs.push(e.message))
  await page.goto(BASE + '/on-thi/thi-thu', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click()
  await page.waitForURL('**/on-thi/phong-thi')
  await page.waitForSelector('body.focus-mode')
  check('phòng thi ẩn bottom nav', await page.locator('.bottom-nav').isHidden())
  check('đồng hồ bắt đầu 60:00', /^(60:00|59:5\d)$/.test((await page.locator('.x-clock .tnum').textContent()) ?? ''))
  check('không lộ đáp án trước khi nộp', (await page.locator('.x-feedback, .is-correct').count()) === 0)
  await page.locator('.x-option').nth(1).click()
  await page.getByRole('button', { name: /Đánh dấu/ }).click()
  await page.getByRole('button', { name: 'Câu tiếp' }).click()
  await page.locator('.x-option').nth(0).click()
  await page.waitForTimeout(400)
  await page.reload({ waitUntil: 'networkidle' })
  check('reload: giữ câu hiện tại', (await page.locator('.x-qno .tnum').textContent()) === '2')
  check('reload: giữ đáp án', (await page.locator('.x-room-count b').textContent()) === '2')
  await page.getByRole('button', { name: /mở bảng câu hỏi/ }).click()
  const sheet = page.locator('dialog.x-sheet')
  check('bottom sheet mở', await sheet.isVisible())
  check('bảng 60 câu', (await sheet.locator('.x-cell[aria-label^="Câu"]').count()) === 60)
  check('câu 1 có nhãn đã trả lời + đánh dấu', ((await sheet.locator('.x-cell').first().getAttribute('aria-label')) ?? '').includes('đã đánh dấu'))
  await sheet.locator('.x-cell').nth(9).click()
  check('nhảy tới câu 10', (await page.locator('.x-qno .tnum').textContent()) === '10')
  await page.screenshot({ path: `${OUT}/room-390.png` })
  await page.getByRole('button', { name: 'Nộp bài' }).first().click()
  const dlg = page.locator('dialog.x-sheet')
  check('hộp xác nhận báo số câu chưa trả lời', ((await dlg.textContent()) ?? '').includes('58'))
  await page.screenshot({ path: `${OUT}/submit-390.png` })
  await dlg.getByRole('button', { name: 'Nộp bài' }).click()
  await page.waitForURL('**/on-thi/ket-qua/**')
  await page.waitForSelector('.x-result')
  const txt = (await page.textContent('main')) ?? ''
  check('trang kết quả có ngưỡng mô phỏng', txt.includes('ngưỡng mô phỏng') && txt.includes('Bỏ trống'))
  await page.screenshot({ path: `${OUT}/result-390.png`, fullPage: false })
  await page.goBack()
  await page.waitForTimeout(300)
  check('không mở lại bài đã nộp', !page.url().endsWith('/phong-thi') || (await page.locator('.x-room').count()) === 0)
  check('không lỗi JS trong luồng thi', errs.length === 0, errs.join(' | '))
  await ctx.close()
}

// 4) Hết giờ: tự nộp một lần (đồng hồ giả lập), kể cả khi mở lại app sau hạn.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await page.clock.install({ time: new Date('2026-12-16T08:00:00') })
  await page.goto(BASE + '/on-thi/thi-thu?mon=english', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click()
  await page.waitForURL('**/on-thi/phong-thi')
  await page.waitForSelector('.x-room-panel')
  check('desktop: bảng câu hỏi bên phải', await page.locator('.x-room-panel').isVisible())
  await page.locator('.x-option').first().click()
  await page.screenshot({ path: `${OUT}/room-1440.png` })
  await page.clock.fastForward(60 * 60_000 + 5000)
  await page.waitForURL('**/ket-qua/**', { timeout: 10000 })
  check('hết giờ tự nộp', page.url().includes('het-gio=1'))
  const prep = await page.evaluate(async () => {
    const db = await new Promise((res) => { const r = indexedDB.open('sansan-studio'); r.onsuccess = () => res(r.result) })
    const tx = db.transaction(db.objectStoreNames[0], 'readonly')
    const v = await new Promise((res) => { const r = tx.objectStore(db.objectStoreNames[0]).get('app-data'); r.onsuccess = () => res(r.result) })
    return { attempts: v.examPrep.attempts.length, active: v.examPrep.active, by: v.examPrep.attempts[0].submittedBy }
  })
  check('chỉ một kết quả, nộp do hết giờ', prep.attempts === 1 && prep.active === null && prep.by === 'timeout', JSON.stringify(prep))
  await page.goto(BASE + '/on-thi/thi-thu', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click()
  await page.waitForURL('**/on-thi/phong-thi')
  // Chờ bài thi được ghi xuống IndexedDB trước khi rời trang (ghi là bất đồng bộ; điều hướng ngay có thể hủy giao dịch).
  await page.waitForFunction(async () => { const db = await new Promise((res) => { const r = indexedDB.open('sansan-studio'); r.onsuccess = () => res(r.result) }); const tx = db.transaction(db.objectStoreNames[0], 'readonly'); const v = await new Promise((res) => { const r = tx.objectStore(db.objectStoreNames[0]).get('app-data'); r.onsuccess = () => res(r.result) }); return !!v?.examPrep?.active }, null, { timeout: 5000 })
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  await page.clock.fastForward(61 * 60_000)
  await page.goto(BASE + '/on-thi', { waitUntil: 'networkidle' })
  // Chờ điều hướng thay vì ngủ cố định 500 ms (trước đây chập chờn khi máy chậm).
  await page.waitForURL('**/ket-qua/**', { timeout: 8000 }).catch(() => {})
  check('mở lại sau hạn: tự nộp và chuyển tới kết quả', page.url().includes('/ket-qua/'))
  await ctx.close()
}

// 5) Hai tab: nộp ở tab A, tab B không tạo kết quả thứ hai.
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const a = await ctx.newPage()
  await a.goto(BASE + '/on-thi/thi-thu', { waitUntil: 'networkidle' })
  await a.getByRole('button', { name: 'Bắt đầu' }).first().click()
  await a.waitForURL('**/on-thi/phong-thi')
  await a.locator('.x-option').first().click()
  await a.waitForTimeout(400)
  const b = await ctx.newPage()
  await b.goto(BASE + '/on-thi/phong-thi', { waitUntil: 'networkidle' })
  check('tab B thấy cùng phiên', (await b.locator('.x-room-count b').textContent()) === '1')
  await a.getByRole('button', { name: 'Nộp bài' }).first().click()
  await a.locator('dialog.x-sheet').getByRole('button', { name: 'Nộp bài' }).click()
  await a.waitForURL('**/ket-qua/**')
  await b.waitForTimeout(800)
  check('tab B tự rời phòng thi sau khi tab A nộp', b.url().includes('/ket-qua/'), b.url())
  const n = await b.evaluate(async () => {
    const db = await new Promise((res) => { const r = indexedDB.open('sansan-studio'); r.onsuccess = () => res(r.result) })
    const tx = db.transaction(db.objectStoreNames[0], 'readonly')
    const v = await new Promise((res) => { const r = tx.objectStore(db.objectStoreNames[0]).get('app-data'); r.onsuccess = () => res(r.result) })
    return v.examPrep.attempts.length
  })
  check('hai tab: chỉ 1 kết quả', n === 1, String(n))
  await ctx.close()
}

// 6) Luyện tập: phản hồi ngay, đúng/sai có nhãn chữ.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await ctx.newPage()
  await page.goto(BASE + '/on-thi/kien-thuc', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /Luyện nhanh 10 câu/ }).click()
  await page.waitForURL('**/on-thi/luyen')
  await page.locator('.x-option').first().click()
  await page.getByRole('button', { name: 'Kiểm tra' }).click()
  const fb = (await page.locator('.x-feedback').textContent()) ?? ''
  check('phản hồi có nhãn chữ', /Chính xác|Chưa đúng/.test(fb) && fb.includes('Đáp án'))
  check('đáp án đúng có nhãn', (await page.locator('.x-option.is-correct .x-mark').count()) === 1)
  await page.screenshot({ path: `${OUT}/practice-390.png` })
  await ctx.close()
}

// 7) Writing Studio: bắt đầu, gõ, tự lưu qua reload, chuyển Đề bài/Bài làm trên mobile.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await ctx.newPage()
  await page.goto(BASE + '/on-thi/thi-viet/S01', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Bắt đầu làm bài' }).click()
  await page.getByRole('tab', { name: 'Bài làm' }).click()
  await page.locator('textarea.x-editor').fill('Tiêu đề thử nghiệm cho bài viết')
  await page.waitForTimeout(900)
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('tab', { name: 'Bài làm' }).click()
  check('bài viết tự lưu qua reload', (await page.locator('textarea.x-editor').inputValue()).includes('Tiêu đề thử nghiệm'))
  check('đếm chữ', ((await page.locator('.x-room-count').textContent()) ?? '').includes('7'))
  await page.screenshot({ path: `${OUT}/writer-390.png` })
  await ctx.close()
}

// 8) PWA: manifest, SW điều khiển trang, offline mở deep link và vào phòng thi.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await ctx.newPage()
  const man = await (await page.request.get(BASE + '/manifest.webmanifest')).json()
  check('manifest đủ trường', man.name === 'SanSan - Journalism & Broadcast Studio' && man.short_name === 'SanSan' && man.display === 'standalone' && man.lang === 'vi' && man.icons.some((i) => i.purpose === 'maskable') && man.icons.some((i) => i.sizes === '512x512'))
  for (const p of ['/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable-512.png', '/icons/apple-touch-icon.png']) check(`icon ${p}`, (await page.request.get(BASE + p)).headers()['content-type']?.includes('png'))
  await page.goto(BASE + '/', { waitUntil: 'networkidle' })
  check('apple-touch-icon & manifest link', (await page.locator('link[rel="apple-touch-icon"]').count()) === 1 && (await page.locator('link[rel="manifest"]').count()) === 1)
  check('không chặn zoom', !((await page.getAttribute('meta[name=viewport]', 'content')) ?? '').includes('user-scalable=no'))
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload({ waitUntil: 'networkidle' })
  check('SW điều khiển trang', await page.evaluate(() => !!navigator.serviceWorker.controller))
  await page.waitForTimeout(800)
  await ctx.setOffline(true)
  await page.goto(BASE + '/on-thi/thi-thu', { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('h1')
  check('offline: mở deep link /on-thi/thi-thu', ((await page.textContent('h1')) ?? '').includes('Thi thử'))
  check('offline: hiện nhãn Ngoại tuyến', await page.locator('.topbar .offline-badge').isVisible())
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click()
  await page.waitForURL('**/phong-thi')
  await page.waitForSelector('.x-option')
  check('offline: vào phòng thi', await page.locator('.x-option').first().isVisible())
  await page.screenshot({ path: `${OUT}/offline-room-390.png` })
  await ctx.setOffline(false)
  await ctx.close()
}

// 9) Bàn phím: phím tắt trong phòng thi, focus hiển thị.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await page.goto(BASE + '/on-thi/thi-thu', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Bắt đầu' }).first().click()
  await page.waitForURL('**/phong-thi')
  await page.waitForSelector('.x-option')
  for (const k of ['2', 'f', 'ArrowRight']) { await page.keyboard.press(k); await page.waitForTimeout(150) }
  check('phím tắt 2/F/→', (await page.locator('.x-qno .tnum').textContent()) === '2' && (await page.locator('.x-palette-grid .x-cell.is-flagged').count()) === 1 && (await page.locator('.x-room-count b').textContent()) === '1')
  await ctx.close()
}

await browser.close()

// 10) WebKit (nếu có): smoke test trang chủ & phòng thi.
try {
  const wk = await webkit.launch()
  const page = await wk.newPage({ viewport: { width: 390, height: 844 } })
  await page.goto(BASE + '/on-thi/thi-thu', { waitUntil: 'networkidle' })
  check('WebKit: sảnh thi thử', ((await page.textContent('h1')) ?? '').includes('Thi thử'))
  await wk.close()
} catch (e) { results.push({ name: 'WebKit smoke', status: 'NOT RUN', detail: String(e.message).split('\n')[0] }) }

const summary = { pass: results.filter((r) => r.status === 'PASS').length, fail: results.filter((r) => r.status === 'FAIL').length, notRun: results.filter((r) => r.status === 'NOT RUN').length }
console.log(JSON.stringify({ summary, failures: results.filter((r) => r.status !== 'PASS') }, null, 1))
process.exit(summary.fail ? 1 : 0)
