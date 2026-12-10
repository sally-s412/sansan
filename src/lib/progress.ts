import type { Lesson, QuizQuestion } from '../content/types'
import type { AppData, LessonProgress } from './schema'

/** Chấm quiz khách quan. answers[i] = chỉ số lựa chọn hoặc -1 nếu bỏ trống. */
export function gradeQuiz(questions: QuizQuestion[], answers: number[]) {
  const results = questions.map((q, i) => ({ id: q.id, correct: answers[i] === q.answer, chosen: answers[i] ?? -1 }))
  const score = results.filter((r) => r.correct).length
  return { score, total: questions.length, results, unanswered: results.filter((r) => r.chosen < 0).length }
}

export const MASTERY_THRESHOLD = 0.7

export function recordQuiz(p: LessonProgress | undefined, lessonId: string, score: number, total: number, answers: number[], now: string): LessonProgress {
  const base: LessonProgress = p ?? { lessonId, reviewCount: 0 }
  const prev = base.quiz
  return {
    ...base,
    quiz: { attempts: (prev?.attempts ?? 0) + 1, lastScore: score, total, lastAt: now, answers, bestScore: Math.max(prev?.bestScore ?? 0, score) },
  }
}

/** Các trạng thái tách biệt — không suy ra "thành thạo" từ việc chỉ mở bài. */
export function lessonState(p: LessonProgress | undefined) {
  return {
    read: !!p?.readAt,
    quizDone: !!p?.quiz,
    submitted: !!p?.submittedAt,
    reviewed: !!p?.reviewedAt,
    quizRatio: p?.quiz ? p.quiz.lastScore / Math.max(1, p.quiz.total) : null,
  }
}

/**
 * Quy tắc ôn tập (hiển thị cho người dùng):
 * - Chỉ bài đã làm quiz mới vào hàng ôn.
 * - Lần quiz gần nhất < 70%: ôn sau 1 ngày.
 * - Đạt ≥ 70%: ôn sau 3 ngày, rồi 7, rồi 21 ngày tính từ lần ôn gần nhất (theo số lần đã ôn).
 * - Sau 3 lần ôn đạt, bài ra khỏi hàng ôn.
 */
export const REVIEW_RULE_TEXT =
  'Chỉ bài đã làm quiz mới được gợi ý ôn. Điểm lần gần nhất dưới 70% → ôn sau 1 ngày. Từ 70% trở lên → ôn sau 3, 7 rồi 21 ngày (tính từ lần ôn hoặc quiz gần nhất). Sau 3 lần ôn, bài ra khỏi hàng ôn.'

const INTERVALS = [3, 7, 21]
const DAY = 86400000

export function reviewDueAt(p: LessonProgress | undefined): Date | null {
  if (!p?.quiz) return null
  const ratio = p.quiz.lastScore / Math.max(1, p.quiz.total)
  const anchorIso = [p.reviewedAt, p.quiz.lastAt].filter(Boolean).sort().at(-1)!
  const anchor = new Date(anchorIso).getTime()
  if (ratio < MASTERY_THRESHOLD) return new Date(anchor + DAY)
  if (p.reviewCount >= INTERVALS.length) return null
  return new Date(anchor + INTERVALS[p.reviewCount] * DAY)
}

export function dueReviews(data: AppData, lessons: Lesson[], now = new Date()) {
  return lessons
    .map((l) => ({ lesson: l, due: reviewDueAt(data.progress[l.id]), progress: data.progress[l.id] }))
    .filter((x): x is { lesson: Lesson; due: Date; progress: LessonProgress } => x.due !== null)
    .map((x) => ({ ...x, isDue: x.due.getTime() <= now.getTime() }))
    .sort((a, b) => a.due.getTime() - b.due.getTime())
}

/** Gợi ý bước tiếp theo có lý do, dựa trên dữ liệu thật. */
export function nextSuggestion(data: AppData, lessons: Lesson[], recommended: string[]): { lesson: Lesson; reason: string } | null {
  const byId = new Map(lessons.map((l) => [l.id, l]))
  const prereqsMet = (l: Lesson) => l.prerequisites.every((p) => data.progress[p]?.readAt)
  // 1. Bài đang dở: đã đọc nhưng chưa làm quiz
  const unfinished = lessons.find((l) => data.progress[l.id]?.readAt && !data.progress[l.id]?.quiz)
  if (unfinished) return { lesson: unfinished, reason: 'Bạn đã đọc bài này nhưng chưa làm quiz.' }
  // 2. Bài tiếp theo trong lộ trình đã chọn
  for (const id of recommended) {
    const l = byId.get(id)
    if (l && !data.progress[id]?.readAt) {
      return { lesson: l, reason: prereqsMet(l) ? 'Bài tiếp theo trong lộ trình bạn chọn.' : 'Bài tiếp theo trong lộ trình (gợi ý đọc bài nền trước, nhưng bạn vẫn có thể học ngay).' }
    }
  }
  // 3. Bài đầu tiên chưa đọc mà đủ điều kiện
  const open = lessons.find((l) => !data.progress[l.id]?.readAt && prereqsMet(l))
  if (open) return { lesson: open, reason: open.prerequisites.length ? 'Bạn đã đọc các bài nền của bài này.' : 'Bài nền tảng, không cần học trước bài nào.' }
  return null
}
