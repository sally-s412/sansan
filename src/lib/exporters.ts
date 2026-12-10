import { roleById } from '../content/roles'
import { REVIEW_CHECKS } from './reviewChecks'
import { type AppData, APP_ID, FACT_STATUS_LABEL, type Project, SCHEMA_VERSION } from './schema'
import { estimateReadSeconds, formatDuration, parseDuration, parseRate, sumDurations } from './timing'
import { formatVnd, parseMoney } from './text'

export function backupJson(data: AppData): string {
  return JSON.stringify({ ...data, app: APP_ID, schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString() }, null, 2)
}

export function projectJson(p: Project): string {
  return JSON.stringify({ app: APP_ID, kind: 'project', schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), project: p }, null, 2)
}

const csvCell = (v: string) => {
  // Chặn công thức (CSV injection) và escape dấu nháy
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
  return /[",\n\r;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

export function rundownCsv(p: Project): string {
  const head = ['STT', 'Slug', 'Loại', 'Dự kiến', 'Thực tế', 'Phụ trách', 'Cue', 'Trạng thái', 'Co giãn']
  const rows = p.rundown.items.map((it, i) => [String(i + 1), it.slug, it.type, it.plannedText, it.actualText, it.owner, it.cue, it.status, it.flex])
  const sum = sumDurations(p.rundown.items.map((i) => i.plannedText))
  rows.push(['', 'TỔNG (dự kiến)', '', formatDuration(sum.total) + (sum.missing.length + sum.invalid.length ? ' (thiếu/sai dữ liệu)' : ''), '', '', '', '', ''])
  // BOM để Excel đọc đúng UTF-8
  return '﻿' + [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n')
}

const md = (s: string) => (s.trim() ? s.trim() : '_(chưa điền)_')
const cell = (s: string) => (s || '').replace(/\|/g, '\\|').replace(/\n/g, ' ')

export function projectMarkdown(p: Project): string {
  const L: string[] = []
  L.push(`# Hồ sơ sản xuất: ${p.title}`)
  L.push('')
  L.push(`> Xuất từ SanSan - Journalism & Broadcast Studio, ${new Date().toLocaleString('vi-VN')}.${p.isSample ? ' **Hồ sơ mẫu, dữ kiện giả định.**' : ''} Đây là hồ sơ luyện tập, không phải chứng nhận năng lực.`)
  L.push('')
  L.push('## 1. Pitch')
  const pitchLabels: [keyof Project['pitch'], string][] = [['problem', 'Vấn đề / câu hỏi đề tài'], ['audience', 'Công chúng'], ['angle', 'Góc tiếp cận'], ['newsValue', 'Giá trị tin'], ['evidence', 'Chứng cứ dự kiến'], ['characters', 'Nhân vật / nguồn'], ['visuals', 'Hình ảnh / âm thanh'], ['risks', 'Rủi ro']]
  for (const [k, label] of pitchLabels) L.push(`- **${label}:** ${md(p.pitch[k])}`)
  L.push('')
  L.push('## 2. Bảng dữ kiện')
  if (p.facts.length) {
    L.push('| # | Khẳng định | Nguồn | Chứng cứ | Trạng thái | Mâu thuẫn | Việc cần làm |')
    L.push('|---|---|---|---|---|---|---|')
    p.facts.forEach((f, i) => L.push(`| K${i + 1} | ${cell(f.claim)} | ${cell(f.source)} | ${cell(f.evidence)} | ${FACT_STATUS_LABEL[f.status]} | ${cell(f.conflict)} | ${cell([f.todo, f.owner, f.due].filter(Boolean).join(' · '))} |`))
  } else L.push('_(chưa có)_')
  L.push('')
  L.push('## 3. Kế hoạch phỏng vấn')
  if (!p.interviews.length) L.push('_(chưa có)_')
  for (const iv of p.interviews) {
    L.push(`### ${iv.interviewee || 'Nhân vật'}`)
    L.push(`- **Mục tiêu:** ${md(iv.goal)}`)
    L.push(`- **Tư liệu đối chiếu:** ${md(iv.materials)}`)
    iv.questions.forEach((q, i) => L.push(`${i + 1}. ${q.question}${q.followUp ? `\n   - Tiếp nối: ${q.followUp}` : ''}`))
    L.push('')
  }
  L.push('## 4. Shot list')
  if (p.shots.length) {
    L.push('| # | Cỡ cảnh | Nội dung | Mục đích | Âm thanh | Thời lượng | Nguồn | Bắt buộc |')
    L.push('|---|---|---|---|---|---|---|---|')
    p.shots.forEach((s, i) => L.push(`| C${i + 1} | ${cell(s.size)} | ${cell(s.content)} | ${cell(s.purpose)} | ${cell(s.audio)} | ${cell(s.durationText)} | ${cell(s.source)} | ${s.mustHave ? 'Có' : ''} |`))
  } else L.push('_(chưa có)_')
  L.push('')
  L.push('## 5. Kịch bản hai cột')
  const rate = parseRate(p.readingRate) ?? 2.5
  if (p.script.length) {
    L.push('| # | HÌNH | TIẾNG | Loại | Thời lượng |')
    L.push('|---|---|---|---|---|')
    let total = 0
    p.script.forEach((r, i) => {
      const d = parseDuration(r.durationText)
      const sec = d.ok ? d.seconds : r.kind === 'VO' || r.kind === 'STANDUP' ? estimateReadSeconds(r.audio, rate) : 0
      total += sec
      L.push(`| ${i + 1} | ${cell(r.visual)}${r.cg ? ` · CG: ${cell(r.cg)}` : ''}${r.source ? ` · Nguồn: ${cell(r.source)}` : ''} | ${cell(r.audio)} | ${r.kind} | ${formatDuration(sec)}${d.ok ? '' : ' (ước tính)'} |`)
    })
    L.push('')
    L.push(`**Tổng:** ${formatDuration(total)} · Mục tiêu: ${p.scriptTargetText}`)
  } else L.push('_(chưa có)_')
  L.push('')
  L.push('## 6. Kế hoạch sản xuất')
  L.push(`- **Ngày phát:** ${md(p.plan.airDate)}`)
  if (p.plan.tasks.length) {
    L.push('')
    L.push('| Việc | Phụ trách | Bắt đầu | Kết thúc | Phụ thuộc | Trạng thái |')
    L.push('|---|---|---|---|---|---|')
    for (const t of p.plan.tasks) {
      const deps = t.dependsOn.map((id) => p.plan.tasks.find((x) => x.id === id)?.name ?? '?').join(', ')
      L.push(`| ${cell(t.name)} | ${cell(t.owner)} | ${t.start} | ${t.end} | ${cell(deps)} | ${t.status} |`)
    }
  }
  if (p.plan.risks.length) {
    L.push('')
    L.push('**Rủi ro**')
    for (const r of p.plan.risks) L.push(`- ${r.description} (xác suất ${r.likelihood}, tác động ${r.impact}) → ${r.mitigation} — ${r.owner}`)
  }
  if (p.plan.budget.length) {
    L.push('')
    L.push('**Ngân sách minh họa (VND, không phải định mức thực tế)**')
    let sub = 0
    for (const b of p.plan.budget) {
      const q = Number(b.qty.replace(',', '.')) || 0
      const u = parseMoney(b.unitCost) ?? 0
      sub += q * u
      L.push(`- ${b.item}: ${b.qty} × ${formatVnd(u)} = ${formatVnd(q * u)}${b.note ? ` (${b.note})` : ''}`)
    }
    const pct = Number(p.plan.contingencyPct) || 0
    L.push(`- Dự phòng ${pct}%: ${formatVnd((sub * pct) / 100)}`)
    L.push(`- **Tổng:** ${formatVnd(sub * (1 + pct / 100))}`)
  }
  L.push('')
  L.push('## 7. Checklist duyệt')
  for (const c of REVIEW_CHECKS) {
    const r = p.review[c.id]
    const mark = r?.ok === true ? '[x]' : r?.ok === false ? '[!]' : '[ ]'
    L.push(`- ${mark} ${c.label}${r?.note ? ` — ${r.note}` : ''}`)
  }
  L.push('')
  if (p.rundown.items.length) {
    L.push('## Phụ lục: Rundown')
    p.rundown.items.forEach((it, i) => L.push(`${i + 1}. ${it.slug} (${it.type}) — ${it.plannedText || '?'} — ${it.owner}`))
  }
  return L.join('\n')
}

export const roleName = (id: string) => roleById.get(id)?.name ?? id

export function download(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'ho-so'
