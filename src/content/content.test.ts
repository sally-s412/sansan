import { describe, expect, it } from 'vitest'
import { validateContent } from './validate'
import { LESSONS, readyLessons, learnableLessons } from './index'
import { MODULES } from './modules'
import { SOURCES } from './sources'
import { WORKFLOWS } from './workflows'
import { SCENARIOS } from './scenarios'

describe('toàn vẹn nội dung', () => {
  it('không có lỗi ID, tham chiếu, prerequisite, link chéo', () => {
    expect(validateContent()).toEqual([])
  })
  it('có đủ 12 học phần và 12 bài ưu tiên', () => {
    expect(MODULES).toHaveLength(12)
    expect(LESSONS).toHaveLength(12)
  })
  it('bài chưa đủ nguồn không được tính là sẵn sàng', () => {
    // Không nguồn nào được đọc ở phiên này → không bài nào được "ready".
    const verifiedSources = SOURCES.filter((s) => s.accessStatus === 'verified')
    if (verifiedSources.length === 0) expect(readyLessons()).toHaveLength(0)
    expect(learnableLessons().length).toBeGreaterThan(0)
  })
  it('không nguồn nào có checkedAt khi chưa đọc được', () => {
    for (const s of SOURCES) if (s.accessStatus !== 'verified') expect(s.checkedAt).toBeNull()
  })
  it('có ít nhất 4 workflow khác loại và 3 scenario', () => {
    expect(new Set(WORKFLOWS.map((w) => w.kind)).size).toBeGreaterThanOrEqual(4)
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(3)
  })
  it('luồng trực tiếp không có bước dựng/duyệt sau dựng', () => {
    const live = WORKFLOWS.find((w) => w.kind === 'live')!
    expect(live.steps.some((s) => /dựng/i.test(s.title))).toBe(false)
  })
  it('ước tính thời gian không gán đồng loạt một giá trị', () => {
    expect(new Set(LESSONS.map((l) => l.estimate.readMin + l.estimate.practiceMin)).size).toBeGreaterThan(3)
  })
})
