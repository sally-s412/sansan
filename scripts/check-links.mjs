// Kiểm tra liên kết nguồn trong src/content/sources.ts.
// Chạy: npm run check:links
// Chỉ báo cáo. Script KHÔNG tự điền checkedAt: người biên soạn phải mở trang, đối chiếu nội dung,
// rồi mới cập nhật accessStatus/checkedAt bằng tay (xem docs/CONTENT_GUIDELINES.md).
import { readFileSync } from 'node:fs'

const file = new URL('../src/content/sources.ts', import.meta.url)
const text = readFileSync(file, 'utf8')
const entries = [...text.matchAll(/id:\s*'([^']+)'[\s\S]*?url:\s*'([^']+)'/g)].map((m) => ({ id: m[1], url: m[2] }))

if (entries.length === 0) {
  console.error('Không đọc được URL nào từ sources.ts')
  process.exit(1)
}

const check = async ({ id, url }) => {
  const ctl = new AbortController()
  const t = setTimeout(() => ctl.abort(), 15000)
  try {
    let res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: ctl.signal })
    if (res.status === 405 || res.status === 403) res = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctl.signal })
    return { id, url, ok: res.ok, detail: `HTTP ${res.status}${res.redirected ? ` → ${res.url}` : ''}` }
  } catch (e) {
    return { id, url, ok: false, detail: e.name === 'AbortError' ? 'quá 15 giây' : String(e.cause?.code ?? e.message) }
  } finally {
    clearTimeout(t)
  }
}

const results = await Promise.all(entries.map(check))
for (const r of results) console.log(`${r.ok ? 'OK  ' : 'LỖI '} ${r.id.padEnd(4)} ${r.url}  (${r.detail})`)
const bad = results.filter((r) => !r.ok).length
console.log(`\n${results.length - bad}/${results.length} liên kết phản hồi được. Ngày chạy: ${new Date().toISOString().slice(0, 10)}`)
console.log('Nhắc: phản hồi HTTP 200 chưa phải là “đã kiểm chứng nội dung”.')
process.exitCode = bad ? 1 : 0
