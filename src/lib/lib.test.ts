import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { compareToTarget, estimateReadSeconds, formatClock, formatDuration, parseClock, parseDuration, sumDurations, timeline } from './timing'
import { createStore } from './store'
import { memoryBackend, openIdbBackend } from './db'
import { emptyData, newProject, parseBackup, parseProject } from './schema'
import { backupJson, projectJson, projectMarkdown, rundownCsv } from './exporters'
import { dueReviews, gradeQuiz, lessonState, nextSuggestion, recordQuiz, reviewDueAt } from './progress'
import { search } from './search'
import { fold } from './text'
import { LESSONS, lessonById } from '../content'

describe('timing', () => {
  it('phân tích nhiều định dạng', () => {
    expect(parseDuration('1:30')).toEqual({ ok: true, seconds: 90 })
    expect(parseDuration('90')).toEqual({ ok: true, seconds: 90 })
    expect(parseDuration('0:01:30')).toEqual({ ok: true, seconds: 90 })
    expect(parseDuration('1p30')).toEqual({ ok: true, seconds: 90 })
    expect(parseDuration(' 2:05 ')).toEqual({ ok: true, seconds: 125 })
    expect(parseDuration('')).toEqual({ ok: false, reason: 'empty' })
    expect(parseDuration('1:75')).toEqual({ ok: false, reason: 'invalid' })
    expect(parseDuration('abc')).toEqual({ ok: false, reason: 'invalid' })
    expect(parseDuration('-5')).toEqual({ ok: false, reason: 'invalid' })
  })
  it('cộng đúng và báo mục thiếu/sai thay vì coi là 0', () => {
    const r = sumDurations(['1:30', '2:45', '0:50', '3:15', '', 'x'])
    expect(r.total).toBe(500)
    expect(formatDuration(r.total)).toBe('8:20')
    expect(r.missing).toEqual([4])
    expect(r.invalid).toEqual([5])
  })
  it('ví dụ rundown L10 cộng ra 16:00', () => {
    const items = ['0:20', '1:30', '1:15', '0:45', '0:40', '3:00', '4:00', '2:00', '0:40', '0:40', '1:00', '0:10']
    expect(formatDuration(sumDurations(items).total)).toBe('16:00')
  })
  it('so sánh mục tiêu: vượt/thiếu/đúng', () => {
    expect(compareToTarget(960, 900)).toEqual({ state: 'over', delta: 60 })
    expect(compareToTarget(880, 900)).toEqual({ state: 'under', delta: -20 })
    expect(compareToTarget(903, 900).state).toBe('on')
    expect(formatDuration(-20)).toBe('−0:20')
  })
  it('back-time và front-time', () => {
    const start = parseClock('19:00:00')!
    const { front, back } = timeline(start, 900, [60, 120, 720])
    expect(front.map((x) => formatClock(x!))).toEqual(['19:00:00', '19:01:00', '19:03:00'])
    expect(back.map((x) => formatClock(x!))).toEqual(['19:00:00', '19:01:00', '19:03:00'])
    const t2 = timeline(start, 900, [60, null, 60])
    expect(t2.front[2]).toBeNull()
    expect(formatClock(t2.back[2]!)).toBe('19:14:00')
    expect(t2.back[0]).toBeNull()
    expect(parseClock('25:00')).toBeNull()
  })
  it('ước tính lời bình theo âm tiết', () => {
    expect(estimateReadSeconds('một hai ba bốn năm sáu bảy tám chín mười', 2.5)).toBe(4)
    expect(estimateReadSeconds('', 2.5)).toBe(0)
  })
})

describe('persistence (IndexedDB)', () => {
  it('lưu và đọc lại sau "reload"', async () => {
    const backend = await openIdbBackend('test-db-1')
    const s1 = createStore(5)
    await s1.init(backend)
    s1.update((d) => {
      d.notes.push({ id: 'n1', title: 'Ghi chú', body: 'Nội dung có dấu tiếng Việt', createdAt: 'x', updatedAt: 'x' })
      d.bookmarks.push({ id: 'b1', kind: 'lesson', refId: 'L01', createdAt: 'x' })
      d.projects.push(newProject('p1', 'Hồ sơ thử', 'now'))
      d.projects[0].script.push({ id: 's1', visual: 'Toàn bếp', audio: 'NAT', kind: 'NAT', durationText: '0:03', cg: '', source: 'quay mới' })
    })
    await s1.flush()
    expect(s1.status().state).toBe('saved')

    const s2 = createStore(5)
    await s2.init(await openIdbBackend('test-db-1'))
    const d = s2.get()
    expect(d.notes[0].body).toBe('Nội dung có dấu tiếng Việt')
    expect(d.bookmarks[0].refId).toBe('L01')
    expect(d.projects[0].script[0].visual).toBe('Toàn bếp')
  })
  it('dữ liệu hỏng không bị xóa và app vẫn chạy', async () => {
    const b = memoryBackend()
    await b.save('app-data', { app: 'other', foo: 1 })
    const s = createStore(5)
    await s.init(b)
    expect(s.get().notes).toEqual([])
    expect(s.warning()).toMatch(/cất riêng/)
    expect(await b.load('app-data-unreadable')).toEqual({ app: 'other', foo: 1 })
  })
  it('báo lỗi khi lưu thất bại (hết dung lượng)', async () => {
    const b = memoryBackend()
    const s = createStore(1)
    await s.init(b)
    b.save = async () => {
      const e = new Error('quota exceeded')
      e.name = 'QuotaExceededError'
      throw e
    }
    s.update((d) => void d.notes.push({ id: 'n', title: '', body: '', createdAt: '', updatedAt: '' }))
    await s.flush()
    const st = s.status()
    expect(st.state).toBe('error')
    if (st.state === 'error') expect(st.message).toMatch(/dung lượng/)
  })
})

describe('import / export', () => {
  it('backup round-trip', () => {
    const d = emptyData()
    d.projects.push(newProject('p', 'A', 'now'))
    const r = parseBackup(backupJson(d))
    expect(r.ok).toBe(true)
  })
  it('từ chối JSON sai an toàn', () => {
    expect(parseBackup('{not json').ok).toBe(false)
    expect(parseBackup('[]').ok).toBe(false)
    expect(parseBackup(JSON.stringify({ app: 'khac', schemaVersion: 1 })).ok).toBe(false)
    expect(parseBackup(JSON.stringify({ ...emptyData(), schemaVersion: 99 })).ok).toBe(false)
    const bad = { ...emptyData(), notes: [{ id: 1 }] }
    const r = parseBackup(JSON.stringify(bad))
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.errors.join(' ')).toMatch(/notes\[0\]\.id/)
    const badEnum = emptyData() as unknown as Record<string, unknown>
    const p = newProject('p', 'A', 'now') as unknown as Record<string, unknown>
    ;(p.facts as unknown[]).push({ id: 'f', claim: '', source: '', evidence: '', status: 'dung-roi', conflict: '', todo: '', owner: '', due: '' })
    badEnum.projects = [p]
    expect(parseBackup(JSON.stringify(badEnum)).ok).toBe(false)
  })
  it('migration từ v0', () => {
    const r = parseBackup(JSON.stringify({ app: 'sansan-studio', schemaVersion: 0, notes: [] }))
    expect(r.ok).toBe(true)
  })
  it('hồ sơ đơn lẻ: xuất/nhập', () => {
    const p = newProject('p', 'Bếp ăn', 'now')
    expect(parseProject(projectJson(p)).ok).toBe(true)
    expect(parseProject('{"app":"sansan-studio","kind":"project","project":{}}').ok).toBe(false)
  })
  it('markdown và CSV', () => {
    const p = newProject('p', 'Bếp ăn', 'now')
    p.rundown.items.push({ id: 'r', slug: '=SUM(A1)', type: 'Tin', plannedText: '1:00', actualText: '', owner: 'An, "B"', cue: '', status: 'san-sang', flex: 'co-dinh' })
    const csv = rundownCsv(p)
    expect(csv).toContain("'=SUM(A1)")
    expect(csv).toContain('"An, ""B"""')
    expect(csv).toContain('1:00')
    const mdText = projectMarkdown(p)
    expect(mdText).toContain('# Hồ sơ sản xuất: Bếp ăn')
    expect(mdText).toContain('Checklist duyệt')
  })
})

describe('quiz, tiến độ và ôn tập', () => {
  const l = lessonById.get('L10')!
  it('chấm quiz theo đáp án biên soạn', () => {
    const all = gradeQuiz(l.quiz, l.quiz.map((q) => q.answer))
    expect(all.score).toBe(l.quiz.length)
    const none = gradeQuiz(l.quiz, l.quiz.map(() => -1))
    expect(none.score).toBe(0)
    expect(none.unanswered).toBe(l.quiz.length)
  })
  it('người dùng mới không có tiến độ giả', () => {
    const d = emptyData()
    expect(Object.keys(d.progress)).toHaveLength(0)
    expect(dueReviews(d, LESSONS)).toHaveLength(0)
    expect(lessonState(undefined)).toEqual({ read: false, quizDone: false, submitted: false, reviewed: false, quizRatio: null })
  })
  it('tách trạng thái đọc / quiz', () => {
    const p = { lessonId: 'L01', readAt: '2026-01-01T00:00:00Z', reviewCount: 0 }
    expect(lessonState(p).read).toBe(true)
    expect(lessonState(p).quizDone).toBe(false)
    expect(reviewDueAt(p)).toBeNull()
  })
  it('lịch ôn theo kết quả thật', () => {
    const low = recordQuiz(undefined, 'L10', 1, 4, [0, 0, 0, 0], '2026-01-01T00:00:00.000Z')
    expect(reviewDueAt(low)!.toISOString()).toBe('2026-01-02T00:00:00.000Z')
    const high = recordQuiz(undefined, 'L10', 4, 4, [0, 0, 0, 0], '2026-01-01T00:00:00.000Z')
    expect(reviewDueAt(high)!.toISOString()).toBe('2026-01-04T00:00:00.000Z')
    expect(reviewDueAt({ ...high, reviewCount: 1, reviewedAt: '2026-01-05T00:00:00.000Z' })!.toISOString()).toBe('2026-01-12T00:00:00.000Z')
    expect(reviewDueAt({ ...high, reviewCount: 3 })).toBeNull()
    expect(high.quiz!.attempts).toBe(1)
    expect(recordQuiz(high, 'L10', 2, 4, [], 'x').quiz!.bestScore).toBe(4)
  })
  it('gợi ý bước tiếp theo có lý do', () => {
    const d = emptyData()
    const s = nextSuggestion(d, LESSONS, ['L02'])
    expect(s?.lesson.id).toBe('L02')
    d.progress.L02 = { lessonId: 'L02', readAt: 'x', reviewCount: 0 }
    expect(nextSuggestion(d, LESSONS, [])?.reason).toMatch(/chưa làm quiz/)
  })
})

describe('search', () => {
  it('có dấu và không dấu cho cùng kết quả', () => {
    expect(fold('Kịch bản hai cột Đường găng')).toBe('kich ban hai cot duong gang')
    const a = search('kịch bản').map((r) => r.id)
    const b = search('kich ban').map((r) => r.id)
    expect(a.length).toBeGreaterThan(0)
    expect(a).toEqual(b)
  })
  it('tìm thuật ngữ, vai trò và mẫu biểu', () => {
    expect(search('duong gang').some((r) => r.type === 'Thuật ngữ')).toBe(true)
    expect(search('floor manager').some((r) => r.type === 'Vai trò')).toBe(true)
    expect(search('rundown').some((r) => r.type === 'Mẫu biểu')).toBe(true)
  })
  it('không có kết quả trả mảng rỗng', () => {
    expect(search('zzzqqq')).toEqual([])
    expect(search('   ')).toEqual([])
  })
})
