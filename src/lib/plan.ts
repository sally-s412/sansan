import type { BudgetLine, Plan, Task } from './schema'
import { parseMoney } from './text'

const DAY = 86400000
const parseDate = (s: string) => (/^\d{4}-\d{2}-\d{2}$/.test(s) ? Date.parse(s + 'T00:00:00Z') : null)

export interface PlanIssue { taskId?: string; message: string }

/** Kiểm tra lịch: ngày hợp lệ, kết thúc sau bắt đầu, phụ thuộc kết thúc trước, vòng lặp, quá hạn phát. */
export function checkPlan(plan: Plan): PlanIssue[] {
  const issues: PlanIssue[] = []
  const byId = new Map(plan.tasks.map((t) => [t.id, t]))
  const air = parseDate(plan.airDate)
  for (const t of plan.tasks) {
    const s = parseDate(t.start)
    const e = parseDate(t.end)
    const name = t.name || '(chưa đặt tên)'
    if (s !== null && e !== null && e < s) issues.push({ taskId: t.id, message: `“${name}” kết thúc trước khi bắt đầu.` })
    if (air !== null && e !== null && e > air) issues.push({ taskId: t.id, message: `“${name}” kết thúc sau ngày phát.` })
    for (const d of t.dependsOn) {
      const dep = byId.get(d)
      if (!dep) { issues.push({ taskId: t.id, message: `“${name}” phụ thuộc một việc đã bị xóa.` }); continue }
      const de = parseDate(dep.end)
      if (de !== null && s !== null && s < de) issues.push({ taskId: t.id, message: `“${name}” bắt đầu trước khi “${dep.name || '?'}” kết thúc.` })
    }
  }
  // vòng lặp
  const state = new Map<string, 0 | 1 | 2>()
  const visit = (id: string): boolean => {
    if (state.get(id) === 1) return true
    if (state.get(id) === 2) return false
    state.set(id, 1)
    for (const d of byId.get(id)?.dependsOn ?? []) if (byId.has(d) && visit(d)) return true
    state.set(id, 2)
    return false
  }
  for (const t of plan.tasks) if (visit(t.id)) { issues.push({ message: 'Có vòng lặp phụ thuộc giữa các việc.' }); break }
  return issues
}

export function taskDays(t: Task): number | null {
  const s = parseDate(t.start), e = parseDate(t.end)
  if (s === null || e === null || e < s) return null
  return Math.round((e - s) / DAY) + 1
}

/** Đường găng theo thời lượng (ngày): chuỗi phụ thuộc có tổng dài nhất. Bỏ qua nếu có vòng lặp/thiếu ngày. */
export function criticalPath(tasks: Task[]): { ids: string[]; days: number } | null {
  const byId = new Map(tasks.map((t) => [t.id, t]))
  const memo = new Map<string, { days: number; ids: string[] } | null>()
  const visiting = new Set<string>()
  const best = (id: string): { days: number; ids: string[] } | null => {
    if (memo.has(id)) return memo.get(id)!
    if (visiting.has(id)) return null
    visiting.add(id)
    const t = byId.get(id)!
    const own = taskDays(t)
    let res: { days: number; ids: string[] } | null = null
    if (own !== null) {
      let prev: { days: number; ids: string[] } = { days: 0, ids: [] }
      for (const d of t.dependsOn) {
        if (!byId.has(d)) continue
        const r = best(d)
        if (r === null) { prev = { days: -1, ids: [] }; break }
        if (r.days > prev.days) prev = r
      }
      res = prev.days < 0 ? null : { days: prev.days + own, ids: [...prev.ids, id] }
    }
    visiting.delete(id)
    memo.set(id, res)
    return res
  }
  let out: { ids: string[]; days: number } | null = null
  for (const t of tasks) {
    const r = best(t.id)
    if (r && (!out || r.days > out.days)) out = r
  }
  return out
}

export function budgetTotals(lines: BudgetLine[], contingencyPct: string) {
  let subtotal = 0
  const invalid: string[] = []
  for (const b of lines) {
    const q = Number(b.qty.replace(',', '.'))
    const u = parseMoney(b.unitCost)
    if (!Number.isFinite(q) || q < 0 || (b.qty.trim() === '')) { invalid.push(b.id); continue }
    if (u === null) { invalid.push(b.id); continue }
    subtotal += q * u
  }
  const pct = Number(contingencyPct.replace(',', '.'))
  const pctOk = Number.isFinite(pct) && pct >= 0 && pct <= 100
  const contingency = pctOk ? (subtotal * pct) / 100 : 0
  return { subtotal, contingency, total: subtotal + contingency, invalid, pctOk }
}
