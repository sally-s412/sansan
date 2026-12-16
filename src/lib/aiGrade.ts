/**
 * Gọi máy chủ SanSan để chấm thử bài viết (tùy chọn). Trình duyệt KHÔNG giữ khóa API nào —
 * chỉ giữ “mã truy cập” do chủ ứng dụng đặt, lưu localStorage trên thiết bị này.
 * Kết quả không được lưu vào dữ liệu học tập; người dùng tự quyết định có điền vào ô tự chấm hay không.
 */
import type { WritingTask } from '../content/exam/writing'

const KEY = 'sansan.gradeToken'
export type AiGrade = { model: string; criteria: { label: string; points: number; score: number; comment: string }[]; total: number; max: number; overall: string; strengths: string[]; improvements: string[] }

export function getGradeToken() {
  try { return localStorage.getItem(KEY) ?? '' } catch { return '' }
}
export function setGradeToken(v: string) {
  try { if (v.trim()) localStorage.setItem(KEY, v.trim()); else localStorage.removeItem(KEY) } catch { /* bị chặn */ }
}

export async function gradeStatus(): Promise<'on' | 'off' | 'unreachable'> {
  try {
    const r = await fetch('/api/grade', { cache: 'no-store' })
    if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) return 'unreachable'
    return (await r.json()).configured ? 'on' : 'off'
  } catch { return 'unreachable' }
}

export function gradePayload(task: WritingTask, text: string) {
  return {
    consent: true,
    taskId: task.id,
    title: task.title,
    scenario: task.scenario,
    materials: (task.materials ?? []).map((m) => `${m.title}\n${m.body}`).join('\n\n'),
    sections: (task.sections ?? []).map((s) => `${s.title} (${s.points} điểm): ${s.task}`).join('\n') || task.instructions.join('\n'),
    criteria: task.criteria,
    text,
  }
}

export async function requestGrade(task: WritingTask, text: string, signal?: AbortSignal): Promise<{ ok: true; grade: AiGrade } | { ok: false; error: string }> {
  try {
    const r = await fetch('/api/grade', { method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-sansan-token': getGradeToken() }, body: JSON.stringify(gradePayload(task, text)) })
    const data = await r.json().catch(() => null)
    if (!r.ok || !data) return { ok: false, error: data?.error ?? `Máy chủ trả lỗi ${r.status}.` }
    return { ok: true, grade: data as AiGrade }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return { ok: false, error: 'Đã hủy.' }
    return { ok: false, error: 'Không kết nối được máy chủ chấm (cần mạng).' }
  }
}
