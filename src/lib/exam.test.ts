import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { BY_ID, ENGLISH, LAW, NEEDS_REVIEW, readyBank } from '../content/exam'
import { BLUEPRINTS } from '../content/exam/blueprint'
import { FORMS, formsOf, randomForm, validateForm } from '../content/exam/forms'
import { PROFILES, profileById } from '../content/exam/profiles'
import { forTrack, INTERVIEW, WRITING } from '../content/exam/round2'
import { examActions } from './examActions'
import { emptyExam, formatClock, optionOrder, sessionKind, timeLeft, type QuizAttempt } from './examState'
import { passesRound1Part, round1Outcome, round2Outcome, scoreAnswers } from './examScoring'
import { memoryBackend } from './db'
import { emptyData, parseBackup, SCHEMA_VERSION } from './schema'
import { store } from './store'

const prep = () => store.get().examPrep!
const answerAll = (ids: string[], correctCount: number) => Object.fromEntries(ids.map((id, i) => {
  const q = BY_ID.get(id)!
  return [id, i < correctCount ? q.answer : (q.answer + 1) % 4]
}))

describe('chấm điểm vòng 1', () => {
  const form = formsOf('law')[0]!
  it('29/60 chưa đạt, 30/60 đạt — mỗi phần tính riêng', () => {
    expect(scoreAnswers(form.questionIds, answerAll(form.questionIds, 29)).passed).toBe(false)
    expect(scoreAnswers(form.questionIds, answerAll(form.questionIds, 30)).passed).toBe(true)
    expect(passesRound1Part(29)).toBe(false)
    expect(passesRound1Part(30)).toBe(true)
    expect(passesRound1Part(30, 59)).toBe(false)
  })
  it('đếm đúng/sai/bỏ trống và theo chủ đề', () => {
    const answers = answerAll(form.questionIds.slice(0, 50), 40)
    const s = scoreAnswers(form.questionIds, answers)
    expect([s.correct, s.wrong, s.unanswered, s.total]).toEqual([40, 10, 10, 60])
    expect(s.byTopic.reduce((a, t) => a + t.total, 0)).toBe(60)
  })
  it('không cộng bù hai phần; miễn tiếng Anh chỉ khi đã xác nhận', () => {
    const law = { correct: 45, questionIds: form.questionIds } as QuizAttempt
    const eng = { correct: 29, questionIds: formsOf('english')[0]!.questionIds } as QuizAttempt
    expect(round1Outcome(law, eng, false)).toMatchObject({ complete: true, passed: false, engOk: false })
    expect(round1Outcome(law, undefined, true)).toMatchObject({ complete: true, passed: true })
    expect(round1Outcome(law, undefined, false).complete).toBe(false)
  })
})

describe('chấm điểm vòng 2', () => {
  it('viết 70% + phỏng vấn 30%, làm tròn 2 chữ số', () => {
    expect(round2Outcome({ writing: 71.333, interview: 66 })).toMatchObject({ total: 69.73, passed: true })
  })
  it('mỗi phần phải từ 50, không bù cho nhau', () => {
    expect(round2Outcome({ writing: 95, interview: 49 })).toMatchObject({ passed: false })
    expect(round2Outcome({ writing: 49.5, interview: 100 })).toMatchObject({ passed: false })
    expect(round2Outcome({ writing: 50, interview: 50 })).toMatchObject({ total: 50, passed: true })
  })
  it('thực hành từ 50; thiếu điểm thì chưa tính', () => {
    expect(round2Outcome({ practical: 50 })).toMatchObject({ mode: 'practical', passed: true })
    expect(round2Outcome({ writing: 80 })).toBeNull()
  })
})

describe('đồng hồ', () => {
  it('tính theo hạn tuyệt đối, không âm', () => {
    expect(timeLeft(61_000, 0)).toBe(61)
    expect(timeLeft(1000, 5000)).toBe(0)
    expect(timeLeft(null, 0)).toBeNull()
    expect(formatClock(3600)).toBe('60:00')
    expect(formatClock(59)).toBe('00:59')
    expect(formatClock(10800)).toBe('3:00:00')
  })
})

describe('đề cố định và blueprint', () => {
  it('mọi đề hợp lệ, không chứa câu NEEDS_REVIEW, không trùng câu giữa các đề', () => {
    for (const f of FORMS) {
      expect(validateForm(f, BY_ID)).toEqual([])
      expect(f.questionIds.some((id) => NEEDS_REVIEW[id])).toBe(false)
    }
    for (const s of ['law', 'english'] as const) {
      const ids = formsOf(s).flatMap((f) => f.questionIds)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
  it('đề ngẫu nhiên đúng ma trận, xác định theo seed, bài đọc không bị tách', () => {
    const a = randomForm('english', readyBank('english'), 'seed-1')!
    expect(a).toEqual(randomForm('english', readyBank('english'), 'seed-1'))
    const errs = validateForm({ id: 'R', subject: 'english', version: 1, blueprintVersion: 1, seed: 'seed-1', createdAt: '', questionIds: a }, BY_ID)
    expect(errs).toEqual([])
  })
  it('blueprint tổng 60 câu / 60 phút / ngưỡng 30', () => {
    for (const bp of Object.values(BLUEPRINTS)) expect([bp.groups.reduce((x, g) => x + g.perForm, 0), bp.minutes, bp.passMark]).toEqual([60, 60, 30])
  })
  it('câu hỏi có ID ổn định, 4 phương án, 1 đáp án; nhóm bài đọc có groupId', () => {
    for (const q of [...LAW, ...ENGLISH]) {
      expect(q.options).toHaveLength(4)
      expect(new Set(q.options).size).toBe(4)
      if (q.passage) expect(q.groupId).toBeTruthy()
    }
  })
})

describe('hồ sơ vị trí', () => {
  it('vị trí kỹ thuật không nhận đề phóng viên; mặc định là ôn chung', () => {
    expect(profileById(undefined).id).toBe('chung')
    const eng = PROFILES.find((p) => p.id === 'khac')!
    expect(eng.round2Available).toBe(false)
    expect(forTrack('editor').every((t) => !t.tracks || t.tracks.includes('editor'))).toBe(true)
    expect(forTrack('copyright').some((t) => t.id === 'W12')).toBe(true)
  })
  it('vòng 2 đủ đề tổng hợp, bài kỹ năng và câu phỏng vấn', () => {
    expect(WRITING.filter((t) => t.kind === 'composite').length).toBeGreaterThanOrEqual(6)
    expect(WRITING.filter((t) => t.kind === 'skill').length).toBeGreaterThanOrEqual(15)
    expect(INTERVIEW.length).toBeGreaterThanOrEqual(20)
  })
})

describe('phiên thi (autosave, nộp một lần, hết giờ)', () => {
  beforeAll(async () => { await store.init(memoryBackend()) })
  afterEach(() => { vi.useRealTimers(); store.replace({ ...emptyData(), examPrep: emptyExam() }) })
  const formId = formsOf('law')[0]!.id

  it('thi thử chụp cố định thứ tự câu của đề; thứ tự phương án ổn định khi tải lại', () => {
    expect(examActions.startForm(formId)).toBe(true)
    const s = prep().active!
    expect(s.questionIds).toEqual(FORMS.find((f) => f.id === formId)!.questionIds)
    expect(sessionKind(s)).toBe('mock')
    expect(s.deadlineAt! - s.startedAt).toBe(60 * 60_000)
    expect(optionOrder(s.id, s.questionIds[0]!)).toEqual(optionOrder(s.id, s.questionIds[0]!))
  })
  it('lưu đáp án ngay; nộp hai lần chỉ tạo một kết quả', () => {
    examActions.startForm(formId)
    const s = prep().active!
    examActions.choose(s.questionIds[0]!, 2)
    expect(prep().active!.answers[s.questionIds[0]!]).toBe(2)
    const r1 = examActions.finish(s.id)
    const r2 = examActions.finish(s.id)
    expect(r1?.id).toBe(s.id)
    expect(r2).toBeNull()
    expect(prep().attempts.filter((a) => a.id === s.id)).toHaveLength(1)
    expect(prep().active).toBeNull()
  })
  it('sau hạn nộp không chọn được đáp án; mở app lại thì tự nộp đúng một lần', () => {
    vi.useFakeTimers()
    vi.setSystemTime(1_000_000)
    examActions.startForm(formId)
    const s = prep().active!
    vi.setSystemTime(1_000_000 + 61 * 60_000)
    examActions.choose(s.questionIds[1]!, 1)
    expect(prep().active!.answers[s.questionIds[1]!]).toBeUndefined()
    const r = examActions.finishExpired()
    expect(r?.submittedBy).toBe('timeout')
    expect(examActions.finishExpired()).toBeNull()
  })
  it('đánh dấu câu và bỏ chọn', () => {
    examActions.startForm(formId)
    const id = prep().active!.questionIds[3]!
    examActions.toggleFlag(id)
    expect(prep().active!.flagged).toContain(id)
    examActions.choose(id, 0); examActions.clear(id)
    expect(prep().active!.answers[id]).toBeUndefined()
  })
  it('không cho bắt đầu thi thử khi không đủ 60 câu', () => {
    expect(examActions.start('law', 'x', 'mock', LAW.slice(0, 10), 60)).toBe(false)
  })
  it('bài viết: hết giờ không sửa được; nộp ghi thời điểm không vượt hạn', () => {
    vi.useFakeTimers()
    vi.setSystemTime(5_000_000)
    examActions.startWriting('S06')
    examActions.write('S06', 'bản nháp')
    vi.setSystemTime(5_000_000 + 16 * 60_000)
    examActions.write('S06', 'sửa sau giờ')
    examActions.submitWriting('S06')
    const d = prep().writing.S06!
    expect(d.text).toBe('bản nháp')
    expect(d.submittedAt).toBe(d.deadlineAt)
  })
})

describe('dữ liệu & sao lưu', () => {
  it('bản sao lưu cũ (chưa có trường mới) vẫn khôi phục được', () => {
    const old = { ...emptyData(), examPrep: { progress: {}, saved: ['law-VC-1'], attempts: [{ id: 'a', subject: 'law', mode: 'exam', title: 'Thi thử', questionIds: ['law-VC-1'], answers: { 'law-VC-1': 0 }, correct: 1, completedAt: 1 }], active: null, writing: {} } }
    const r = parseBackup(JSON.stringify(old))
    expect(r.ok).toBe(true)
  })
  it('giữ phiên bản dữ liệu 1 để bản app trước vẫn đọc được (rollback an toàn)', () => {
    expect(SCHEMA_VERSION).toBe(1)
  })
  it('chấp nhận trường mới hợp lệ, từ chối giá trị sai', () => {
    const p = { ...emptyExam(), profile: { id: 'vtc-btv', englishExempt: null, examDate: null, updatedAt: 1 }, interviews: [], round2: { writing: 70, interview: null, practical: null } }
    expect(parseBackup(JSON.stringify({ ...emptyData(), examPrep: p })).ok).toBe(true)
    const bad = { ...p, attempts: [{ id: 'a', subject: 'law', mode: 'exam', title: 't', questionIds: [], answers: {}, correct: 0, completedAt: 1, kind: 'cheat' }] }
    expect(parseBackup(JSON.stringify({ ...emptyData(), examPrep: bad })).ok).toBe(false)
  })
})
