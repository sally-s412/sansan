import { PART1 } from './lessons/part1'
import { PART2 } from './lessons/part2'
import { PART3 } from './lessons/part3'
import type { Lesson } from './types'

export const LESSONS: Lesson[] = [...PART1, ...PART2, ...PART3]
export const lessonById = new Map(LESSONS.map((l) => [l.id, l]))
export const lessonsOfModule = (moduleId: string) =>
  LESSONS.filter((l) => l.moduleId === moduleId).sort((a, b) => a.order - b.order)

/** Chỉ bài 'ready' mới tính là sẵn sàng (đã đối chiếu nguồn). */
export const readyLessons = () => LESSONS.filter((l) => l.status === 'ready')
/** Bài có nội dung đầy đủ để học, kể cả đang chờ đối chiếu nguồn. */
export const learnableLessons = () => LESSONS.filter((l) => l.status !== 'draft')

export const LESSON_STATUS_LABEL: Record<Lesson['status'], string> = {
  ready: 'Đã đối chiếu nguồn',
  'needs-source-review': 'Chờ đối chiếu nguồn',
  draft: 'Bản nháp',
}

export const lessonMinutes = (l: Lesson) => l.estimate.readMin + l.estimate.practiceMin
