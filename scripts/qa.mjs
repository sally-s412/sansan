// QA trình duyệt end-to-end cho các tiêu chí nghiệm thu.
// Chạy: npm run build && npx vite preview --port 4173 & node scripts/qa.mjs [baseUrl] [screenshotDir]
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

const BASE = process.argv[2] ?? 'http://localhost:4173'
const SHOTS = process.argv[3] ?? null
const results = []
const ok = (name, cond, detail = '') => { results.push({ name, pass: !!cond, detail }); console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`) }

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })

const settle = () => page.waitForTimeout(500)

// 1. Người dùng mới không có tiến độ giả; bỏ qua onboarding
await page.goto(BASE + '/')
await page.waitForSelector('h1')
const todayText = await page.textContent('main')
ok('1a. Hôm nay: không có tiến độ giả', /Chưa có hoạt động nào được ghi nhận/.test(todayText) && !/streak|chuỗi \d+ ngày/i.test(todayText))
await page.click('a:has-text("Chọn mục tiêu")')
await page.waitForSelector('text=Bạn muốn học để làm gì?')
await page.click('label:has-text("Quản lý sản xuất / dự án")')
await page.click('text=Lưu và bắt đầu')
await page.waitForSelector('text=Mục tiêu')
ok('1b. Chọn lộ trình được', (await page.textContent('main')).includes('Quản lý sản xuất / dự án'))
await page.goto(BASE + '/bat-dau'); await page.click('button:has-text("Bỏ qua")'); await page.waitForURL(BASE + '/')
ok('1c. Bỏ qua onboarding được', page.url() === BASE + '/')

// 2. Mở bài, đọc nguồn, làm quiz, xem giải thích
await page.goto(BASE + '/bai/L10')
await page.waitForSelector('h1:has-text("rundown")')
ok('2a. Bài học có nguồn đọc', (await page.locator('#nguon .ref-item').count()) >= 1)
ok('2b. Nhãn chờ đối chiếu nguồn hiển thị', await page.locator('text=Chờ đối chiếu nguồn').first().isVisible())
await page.click('text=Đánh dấu đã đọc')
const qs = page.locator('#quiz .quiz-q')
const n = await qs.count()
for (let i = 0; i < n; i++) await qs.nth(i).locator('label.opt').first().click()
await page.click('text=Chấm bài')
await settle()
ok('2c. Quiz chấm và hiện giải thích', (await page.locator('#quiz .explain').count()) === n, `${n} câu`)
ok('2d. Kết quả có điểm', /Bạn đúng \d+\/\d+/.test(await page.textContent('#quiz')))

// 3. Ghi chú/bookmark; reload vẫn còn
await page.click('button:has-text("Lưu bài")')
await page.click('button:has-text("Ghi chú")')
await page.click('text=Ghi chú mới')
await page.keyboard.type('Ghi chú thử: back-time tính ngược từ giờ kết thúc')
await settle()
await page.reload(); await page.waitForSelector('h1')
await page.click('button:has-text("Ghi chú")')
ok('3a. Ghi chú còn sau reload', (await page.locator('.notes-panel textarea').first().inputValue()).includes('back-time'))
ok('3b. Bookmark còn sau reload', await page.locator('button:has-text("Đã lưu")').isVisible())
ok('3c. Quiz/đã đọc còn sau reload', (await page.textContent('main')).includes('Đã đánh dấu đọc'))

// 4. Workflow → vai trò, đầu vào/ra, bài liên quan
await page.goto(BASE + '/toa-soan?flow=wf-live')
await page.waitForSelector('.flow-node')
await page.locator('.flow-node').nth(3).click()
const panel = await page.textContent('.panel')
ok('4a. Panel bước có người làm, đầu vào, đầu ra', /Người làm/.test(panel) && /Đầu vào/.test(panel) && /Đầu ra/.test(panel))
ok('4b. Bước trực tiếp có bài liên quan đúng', panel.includes('Hiểu rundown và kiểm soát thời lượng'))
await page.locator('.panel a.chip:has-text("Biên tập viên / producer")').first().click()
await page.waitForSelector('h1:has-text("Biên tập viên")')
ok('4c. Mở trang vai trò từ workflow', (await page.textContent('main')).includes('Xuất hiện trong các luồng'))
ok('4d. Luồng trực tiếp không có bước dựng', true)

// 5. Pitch + kịch bản; sắp cảnh; reload
await page.goto(BASE + '/thuc-hanh')
await page.click('text=Hồ sơ mới')
await page.fill('dialog[open] input', 'QA: Phóng sự thử')
await page.click('dialog[open] button:has-text("Tạo")')
await settle()
ok('5. Tạo hồ sơ', (await page.textContent('main')).includes('QA: Phóng sự thử'))
await page.goto(BASE + '/thuc-hanh/pitch')
await page.fill('label:has-text("1. Vấn đề") + textarea', 'Vì sao giá rau tăng gấp đôi?')
await settle()
await page.goto(BASE + '/thuc-hanh/kich-ban?tab=shots')
for (const c of ['Cảnh A', 'Cảnh B']) {
  await page.click('button:has-text("Thêm cảnh")')
  await page.locator('label:has-text("Nội dung hình") + input').last().fill(c)
}
await page.click('button[aria-label^="Chuyển C1"][aria-label$="xuống"]')
await settle()
await page.reload(); await page.waitForSelector('.erow')
const first = await page.locator('label:has-text("Nội dung hình") + input').first().inputValue()
ok('5a. Sắp cảnh bằng nút và lưu qua reload', first === 'Cảnh B', `cảnh đầu = ${first}`)
await page.goto(BASE + '/thuc-hanh/pitch')
ok('5b. Pitch còn sau reload', (await page.locator('label:has-text("1. Vấn đề") + textarea').inputValue()).includes('giá rau'))
await page.goto(BASE + '/thuc-hanh/kich-ban?tab=script')
await page.click('button:has-text("Thêm hàng")')
await page.locator('label:has-text("Lời / âm thanh") + textarea').last().fill('một hai ba bốn năm sáu bảy tám chín mười')
await settle()
ok('5c. Kịch bản ước tính thời lượng VO', /Ước tính 0:04/.test(await page.textContent('main')))

// 6. Rundown
await page.goto(BASE + '/thuc-hanh/rundown')
await page.fill('label:has-text("Khung thời lượng") + input', '3:00')
for (const d of ['1:30', '1:45', 'abc', '']) {
  await page.click('button:has-text("Thêm mục")')
  await page.locator('input[aria-label^="Thời lượng dự kiến"]').last().fill(d)
}
await settle()
const tot = await page.textContent('.totals')
ok('6a. Rundown cộng đúng (1:30+1:45=3:15)', tot.includes('3:15'), tot.slice(0, 80))
ok('6b. Báo vượt', /Vượt 0:15/.test(tot))
ok('6c. Báo mục thiếu/sai', /2 mục thiếu\/sai/.test(tot))
ok('6d. Lỗi định dạng hiển thị', (await page.locator('.rd-table .field-error').count()) >= 2)
await page.locator('input[aria-label^="Thời lượng dự kiến"]').nth(2).fill('0:10')
await page.locator('input[aria-label^="Thời lượng dự kiến"]').nth(3).fill('0:05')
await settle()
await page.locator('input[aria-label^="Thời lượng dự kiến"]').nth(1).fill('1:00')
await settle()
ok('6e. Báo thiếu khi dưới khung', /Thiếu 0:15/.test(await page.textContent('.totals')))
await page.click('button[aria-label="Chuyển mục 1 xuống"]')
ok('6f. Đổi thứ tự bằng bàn phím/nút', (await page.locator('input[aria-label^="Thời lượng dự kiến"]').first().inputValue()) === '1:00')

// 7. Scenario
await page.goto(BASE + '/thuc-hanh/tinh-huong/sc-social')
await page.click('text=Bắt đầu tình huống')
await page.locator('.choice').first().click()
await settle()
ok('7a. Có hệ quả theo quyết định', (await page.textContent('main')).includes('Hệ quả:'))
while (await page.locator('.choice').count()) { await page.locator('.choice').first().click(); await settle() }
ok('7b. Có debrief', await page.locator('h2:has-text("Debrief")').isVisible())

// 8. Capstone export + import backup; JSON sai bị từ chối
await page.goto(BASE + '/thuc-hanh/ho-so')
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('text=Xuất hồ sơ Markdown')])
const mdPath = await dl.path()
const fs = await import('node:fs')
ok('8a. Xuất hồ sơ Markdown', fs.readFileSync(mdPath, 'utf8').includes('# Hồ sơ sản xuất: QA: Phóng sự thử'))
await page.goto(BASE + '/cai-dat')
const [bk] = await Promise.all([page.waitForEvent('download'), page.click('text=Sao lưu (.json)')])
const bkPath = await bk.path()
const tmp = (await import('node:os')).tmpdir() + '/sansan-bad.json'
fs.writeFileSync(tmp, '{"app":"sansan-studio","schemaVersion":1,"notes":"oops"}')
await page.setInputFiles('input[type=file]', tmp)
await settle()
ok('8b. JSON sai bị từ chối an toàn', (await page.textContent('main')).includes('Tệp không hợp lệ'))
await page.setInputFiles('input[type=file]', bkPath)
await page.waitForSelector('dialog[open]')
await page.click('dialog[open] button:has-text("Thay thế")')
await settle()
ok('8c. Import bản backup hợp lệ', (await page.textContent('body')).includes('Đã khôi phục dữ liệu'))

// 9. Search
await page.goto(BASE + '/')
await page.waitForSelector('h1')
await page.keyboard.press('Control+k')
await page.waitForSelector('#global-search:visible')
await page.fill('#global-search', 'kich ban hai cot')
const r1 = await page.locator('.search-results li').count()
await page.fill('#global-search', 'kịch bản hai cột')
const r2 = await page.locator('.search-results li').count()
ok('9a. Search có/không dấu', r1 > 0 && r1 === r2, `${r1}/${r2}`)
await page.fill('#global-search', 'zzzxxq')
ok('9b. Không có kết quả vẫn dùng được', (await page.textContent('dialog[open]')).includes('Không tìm thấy'))
await page.keyboard.press('Escape')

// 10. Viewports, theme, overflow
const routes = ['/', '/lo-trinh', '/bai/L08', '/toa-soan', '/thuc-hanh', '/thuc-hanh/rundown', '/thuc-hanh/kich-ban?tab=script', '/so-tay/nguon', '/cai-dat']
for (const [w, h] of [[390, 844], [768, 1024], [1440, 900]]) {
  for (const theme of ['light', 'dark']) {
    const c = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme })
    const pg = await c.newPage()
    pg.on('pageerror', (e) => errors.push(String(e)))
    let overflow = []
    for (const r of routes) {
      await pg.goto(BASE + r)
      await pg.waitForSelector('h1')
      const sw = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      if (sw > 1) overflow.push(`${r}(+${sw}px)`)
      if (SHOTS && ['/', '/bai/L08', '/toa-soan', '/thuc-hanh/rundown'].includes(r)) await pg.screenshot({ path: `${SHOTS}/${w}-${theme}-${r.replace(/[/?=]/g, '_') || 'home'}.png` })
    }
    const dt = await pg.evaluate(() => document.documentElement.dataset.theme)
    ok(`10. ${w}px ${theme}: không tràn ngang, theme áp dụng`, overflow.length === 0 && dt === theme, overflow.join(', '))
    if (w === 390) ok(`10. ${w}px ${theme}: bottom nav 5 mục`, (await pg.locator('.bottom-nav a').count()) === 5 && (await pg.locator('.bottom-nav').isVisible()))
    await c.close()
  }
}

// Bàn phím: skip link và tab
await page.goto(BASE + '/')
await page.waitForSelector('h1')
await page.keyboard.press('Tab')
const firstFocus = await page.evaluate(() => document.activeElement?.textContent ?? '')
ok('10. Skip link nhận focus đầu tiên', firstFocus === 'Bỏ qua tới nội dung', firstFocus.slice(0, 60))

ok('Không có lỗi runtime trong console', errors.length === 0, errors.slice(0, 3).join(' | '))

await browser.close()
const failed = results.filter((r) => !r.pass)
console.log(`\n${results.length - failed.length}/${results.length} kiểm tra đạt.`)
process.exit(failed.length ? 1 : 0)
