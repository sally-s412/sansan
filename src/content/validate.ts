import { LESSONS } from './index'
import { MODULES } from './modules'
import { ROLES } from './roles'
import { WORKFLOWS } from './workflows'
import { SCENARIOS } from './scenarios'
import { PATHS, RUBRICS, TEMPLATES, GLOSSARY } from './catalog'
import { SOURCES } from './sources'
import type { SourceReference } from './types'

/** Các route công cụ hợp lệ (giữ đồng bộ với App.tsx). */
export const TOOL_PATHS = ['', '/toa-soan', '/thuc-hanh/pitch', '/thuc-hanh/xac-minh', '/thuc-hanh/phong-van', '/thuc-hanh/kich-ban', '/thuc-hanh/rundown', '/thuc-hanh/ke-hoach', '/thuc-hanh/ho-so']

/** Trả về danh sách lỗi toàn vẹn nội dung; rỗng = hợp lệ. */
export function validateContent(): string[] {
  const errors: string[] = []
  const dup = (label: string, ids: string[]) => {
    const seen = new Set<string>()
    for (const id of ids) {
      if (seen.has(id)) errors.push(`${label}: ID trùng "${id}"`)
      seen.add(id)
    }
    return seen
  }
  const sourceIds = dup('Source', SOURCES.map((s) => s.id))
  const lessonIds = dup('Lesson', LESSONS.map((l) => l.id))
  const moduleIds = dup('Module', MODULES.map((m) => m.id))
  const roleIds = dup('Role', ROLES.map((r) => r.id))
  dup('Workflow', WORKFLOWS.map((w) => w.id))
  dup('WorkflowStep', WORKFLOWS.flatMap((w) => w.steps.map((s) => s.id)))
  dup('Scenario', SCENARIOS.map((s) => s.id))
  dup('Path', PATHS.map((p) => p.id))
  dup('Term', GLOSSARY.map((t) => t.id))
  const rubricIds = dup('Rubric', RUBRICS.map((r) => r.id))
  const templateIds = dup('Template', TEMPLATES.map((t) => t.id))

  const checkRefs = (where: string, refs: SourceReference[]) => {
    for (const r of refs) {
      if (!sourceIds.has(r.sourceId)) errors.push(`${where}: tham chiếu nguồn không tồn tại ${r.sourceId}`)
      const src = SOURCES.find((s) => s.id === r.sourceId)
      if (r.verified && src && src.accessStatus !== 'verified') errors.push(`${where}: đánh dấu verified nhưng nguồn ${r.sourceId} chưa được đọc`)
      if (!r.supports.trim()) errors.push(`${where}: tham chiếu ${r.sourceId} thiếu mô tả ý được hỗ trợ`)
    }
  }

  for (const s of SOURCES) {
    if (s.accessStatus === 'verified' && !s.checkedAt) errors.push(`Source ${s.id}: verified nhưng thiếu checkedAt`)
    if (s.accessStatus !== 'verified' && s.checkedAt) errors.push(`Source ${s.id}: có checkedAt nhưng chưa verified`)
    if (!/^https:\/\//.test(s.url)) errors.push(`Source ${s.id}: URL không hợp lệ`)
  }

  for (const m of MODULES) {
    for (const p of m.prerequisites) if (!moduleIds.has(p)) errors.push(`Module ${m.id}: prerequisite không tồn tại ${p}`)
    checkRefs(`Module ${m.id}`, m.mappingRefs)
  }

  for (const l of LESSONS) {
    const w = `Lesson ${l.id}`
    if (!moduleIds.has(l.moduleId)) errors.push(`${w}: moduleId không tồn tại`)
    for (const p of l.prerequisites) {
      if (!lessonIds.has(p)) errors.push(`${w}: prerequisite không tồn tại ${p}`)
      if (p === l.id) errors.push(`${w}: tự phụ thuộc chính nó`)
    }
    if (l.quiz.length < 3 || l.quiz.length > 5) errors.push(`${w}: cần 3–5 câu quiz (có ${l.quiz.length})`)
    for (const q of l.quiz) {
      if (q.answer < 0 || q.answer >= q.options.length) errors.push(`${w}/${q.id}: đáp án ngoài phạm vi`)
      if (!q.explanation.trim()) errors.push(`${w}/${q.id}: thiếu giải thích`)
    }
    dup(`${w} quiz`, l.quiz.map((q) => q.id))
    dup(`${w} section`, l.sections.map((s) => s.id))
    if (l.objectives.length === 0) errors.push(`${w}: thiếu mục tiêu`)
    if (!rubricIds.has(l.exercise.rubricId)) errors.push(`${w}: rubric không tồn tại ${l.exercise.rubricId}`)
    if (!TOOL_PATHS.includes(l.exercise.toolPath)) errors.push(`${w}: toolPath không hợp lệ ${l.exercise.toolPath}`)
    for (const r of l.relatedRoles) if (!roleIds.has(r)) errors.push(`${w}: role không tồn tại ${r}`)
    checkRefs(w, l.references)
    for (const s of l.sections) checkRefs(`${w}/${s.id}`, s.refs ?? [])
    if (l.status === 'ready' && !l.references.some((r) => r.verified)) errors.push(`${w}: trạng thái ready nhưng không có tham chiếu đã đối chiếu`)
    if (l.estimate.readMin <= 0 || l.estimate.practiceMin <= 0) errors.push(`${w}: ước tính thời gian không hợp lệ`)
  }

  // Phát hiện vòng lặp prerequisite giữa các bài
  const visiting = new Set<string>()
  const done = new Set<string>()
  const visit = (id: string, stack: string[]) => {
    if (done.has(id)) return
    if (visiting.has(id)) {
      errors.push(`Vòng lặp prerequisite: ${[...stack, id].join(' → ')}`)
      return
    }
    visiting.add(id)
    const l = LESSONS.find((x) => x.id === id)
    for (const p of l?.prerequisites ?? []) visit(p, [...stack, id])
    visiting.delete(id)
    done.add(id)
  }
  for (const l of LESSONS) visit(l.id, [])

  for (const r of ROLES) {
    for (const x of r.worksWith) if (!roleIds.has(x)) errors.push(`Role ${r.id}: worksWith không tồn tại ${x}`)
    for (const x of r.linkedLessons) if (!lessonIds.has(x)) errors.push(`Role ${r.id}: bài không tồn tại ${x}`)
    checkRefs(`Role ${r.id}`, r.refs)
  }

  for (const wf of WORKFLOWS) {
    if (wf.steps.length < 4) errors.push(`Workflow ${wf.id}: quá ít bước`)
    for (const s of wf.steps) {
      const w = `Workflow ${wf.id}/${s.id}`
      for (const r of [s.responsibleRole, ...s.collaborators, ...(s.approver ? [s.approver] : [])]) if (!roleIds.has(r)) errors.push(`${w}: role không tồn tại ${r}`)
      for (const x of s.linkedLessons) if (!lessonIds.has(x)) errors.push(`${w}: bài không tồn tại ${x}`)
      for (const x of s.linkedTemplates) if (!templateIds.has(x)) errors.push(`${w}: mẫu không tồn tại ${x}`)
      checkRefs(w, s.refs)
    }
  }

  for (const sc of SCENARIOS) {
    const nodeIds = new Set(sc.nodes.map((n) => n.id))
    if (!nodeIds.has(sc.start)) errors.push(`Scenario ${sc.id}: start không tồn tại`)
    for (const n of sc.nodes) {
      if (n.choices.length < 2) errors.push(`Scenario ${sc.id}/${n.id}: cần ít nhất 2 lựa chọn`)
      for (const c of n.choices) if (c.next && !nodeIds.has(c.next)) errors.push(`Scenario ${sc.id}/${c.id}: next không tồn tại ${c.next}`)
    }
    for (const x of sc.debrief.linkedLessons) if (!lessonIds.has(x)) errors.push(`Scenario ${sc.id}: bài không tồn tại ${x}`)
  }

  for (const p of PATHS) {
    for (const s of p.steps) if (!moduleIds.has(s.moduleId)) errors.push(`Path ${p.id}: module không tồn tại ${s.moduleId}`)
    for (const x of p.recommendedLessons) if (!lessonIds.has(x)) errors.push(`Path ${p.id}: bài không tồn tại ${x}`)
  }
  for (const t of TEMPLATES) if (!TOOL_PATHS.includes(t.toolPath)) errors.push(`Template ${t.id}: toolPath không hợp lệ`)
  for (const t of GLOSSARY) if (t.lessonId && !lessonIds.has(t.lessonId)) errors.push(`Term ${t.id}: bài không tồn tại`)

  return errors
}
