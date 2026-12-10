import type { Project } from '../../lib/schema'

/** Các bước capstone “Từ đề tài đến hồ sơ sản xuất phóng sự 3 phút”. done = có nội dung tối thiểu (không phải chất lượng). */
export function capstoneSteps(p: Project) {
  const pitchFilled = Object.values(p.pitch).filter((v) => v.trim()).length
  const reviewDone = Object.values(p.review).filter((r) => r.ok !== null).length
  return [
    { id: 'pitch', title: 'Pitch đề tài', path: '/thuc-hanh/pitch', lesson: 'L03', done: pitchFilled >= 6, detail: `${pitchFilled}/8 mục đã điền` },
    { id: 'facts', title: 'Bảng dữ kiện và kế hoạch xác minh', path: '/thuc-hanh/xac-minh', lesson: 'L04', done: p.facts.filter((f) => f.claim.trim()).length >= 3, detail: `${p.facts.length} khẳng định` },
    { id: 'interview', title: 'Kế hoạch phỏng vấn', path: '/thuc-hanh/phong-van', lesson: 'L05', done: p.interviews.some((i) => i.questions.filter((q) => q.question.trim()).length >= 3), detail: `${p.interviews.length} cuộc phỏng vấn` },
    { id: 'shots', title: 'Shot list', path: '/thuc-hanh/kich-ban?tab=shots', lesson: 'L07', done: p.shots.filter((s) => s.content.trim()).length >= 4, detail: `${p.shots.length} cảnh` },
    { id: 'script', title: 'Kịch bản hai cột', path: '/thuc-hanh/kich-ban?tab=script', lesson: 'L08', done: p.script.filter((s) => s.visual.trim() && s.audio.trim()).length >= 5, detail: `${p.script.length} hàng` },
    { id: 'plan', title: 'Lịch sản xuất', path: '/thuc-hanh/ke-hoach', lesson: 'L09', done: p.plan.tasks.filter((t) => t.name.trim()).length >= 5 && p.plan.risks.length >= 1, detail: `${p.plan.tasks.length} việc, ${p.plan.risks.length} rủi ro` },
    { id: 'review', title: 'Checklist duyệt', path: '/thuc-hanh/ho-so#duyet', lesson: 'L11', done: reviewDone >= 8, detail: `${reviewDone}/12 mục đã đánh giá` },
  ]
}
