import { describe, expect, it } from 'vitest'
import { budgetTotals, checkPlan, criticalPath, taskDays } from './plan'
import type { Plan, Task } from './schema'

const task = (id: string, start: string, end: string, dependsOn: string[] = []): Task => ({
  id, name: id, owner: '', start, end, dependsOn, status: 'chua',
})
const plan = (tasks: Task[], airDate = '2027-01-20'): Plan => ({ airDate, tasks, risks: [], budget: [], contingencyPct: '10' })

describe('kế hoạch sản xuất', () => {
  it('tính số ngày của việc (tính cả hai đầu)', () => {
    expect(taskDays(task('a', '2027-01-01', '2027-01-03'))).toBe(3)
    expect(taskDays(task('a', '2027-01-05', '2027-01-03'))).toBeNull()
    expect(taskDays(task('a', '', '2027-01-03'))).toBeNull()
  })

  it('lịch hợp lệ không có cảnh báo', () => {
    expect(checkPlan(plan([task('a', '2027-01-01', '2027-01-03'), task('b', '2027-01-04', '2027-01-06', ['a'])]))).toEqual([])
  })

  it('báo kết thúc trước bắt đầu, sau ngày phát, bắt đầu trước việc phụ thuộc, phụ thuộc đã xóa', () => {
    const msgs = checkPlan(plan([
      task('a', '2027-01-05', '2027-01-03'),
      task('b', '2027-01-02', '2027-01-25', ['a', 'x']),
    ])).map((i) => i.message).join('\n')
    expect(msgs).toContain('kết thúc trước khi bắt đầu')
    expect(msgs).toContain('kết thúc sau ngày phát')
    expect(msgs).toContain('bắt đầu trước khi')
    expect(msgs).toContain('đã bị xóa')
  })

  it('phát hiện vòng lặp và không tính đường găng khi có vòng', () => {
    const tasks = [task('a', '2027-01-01', '2027-01-02', ['b']), task('b', '2027-01-03', '2027-01-04', ['a'])]
    expect(checkPlan(plan(tasks)).some((i) => i.message.includes('vòng lặp'))).toBe(true)
    expect(criticalPath(tasks)).toBeNull()
  })

  it('đường găng chọn chuỗi phụ thuộc dài nhất', () => {
    const r = criticalPath([
      task('a', '2027-01-01', '2027-01-03'),          // 3 ngày
      task('b', '2027-01-01', '2027-01-01'),          // 1 ngày
      task('c', '2027-01-04', '2027-01-05', ['a', 'b']), // 2 ngày
    ])
    expect(r).toEqual({ ids: ['a', 'c'], days: 5 })
  })

  it('ngân sách VND: cộng đúng, dự phòng theo %, báo dòng sai', () => {
    const t = budgetTotals([
      { id: '1', item: 'Thuê thiết bị', qty: '2', unitCost: '1.500.000', note: '' },
      { id: '2', item: 'Đi lại', qty: '1', unitCost: '300000 đ', note: '' },
      { id: '3', item: 'Sai', qty: 'hai', unitCost: '100', note: '' },
      { id: '4', item: 'Thiếu giá', qty: '1', unitCost: '', note: '' },
    ], '10')
    expect(t.subtotal).toBe(3_300_000)
    expect(t.contingency).toBe(330_000)
    expect(t.total).toBe(3_630_000)
    expect(t.invalid).toEqual(['3', '4'])
    expect(budgetTotals([], '150').pctOk).toBe(false)
  })
})
