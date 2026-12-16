import { BLUEPRINTS, type BlueprintGroup } from './blueprint'
import type { Question, Subject } from './types'
import { GENERATED_FORMS } from './forms.generated'

export type ExamForm = { id: string; subject: Subject; version: number; blueprintVersion: number; seed: string; createdAt: string; questionIds: string[] }

/** Đề cố định: ID và thứ tự câu không đổi giữa các bản phát hành. Đổi nội dung → tăng version, giữ bản cũ trong lịch sử. */
export const FORMS: ExamForm[] = GENERATED_FORMS
export const formById = (id: string | undefined) => FORMS.find((f) => f.id === id)
export const formsOf = (subject: Subject) => FORMS.filter((f) => f.subject === subject)

// ---------- RNG có seed (dùng chung cho đề cố định và đề luyện ngẫu nhiên) ----------
export function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}
export function seededRandom(seed: string): () => number {
  let a = hashString(seed)
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const rand = seededRandom(seed)
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j]!, out[i]!] }
  return out
}

type Unit = { key: string; ids: string[]; difficulty: number }
const itemNo = (id: string) => Number(id.split('-').pop())

/** Gom câu theo đơn vị: câu lẻ hoặc cả nhóm bài đọc (không tách passage). */
export function unitsOf(questions: Question[], group: BlueprintGroup): Unit[] {
  const pool = questions.filter((q) => q.status === 'VERIFIED' && group.topics.includes(q.topic))
  const map = new Map<string, Question[]>()
  for (const q of pool) {
    const key = group.unit ? q.groupId ?? q.id : q.id
    map.set(key, [...(map.get(key) ?? []), q])
  }
  const units: Unit[] = []
  for (const [key, qs] of map) {
    if (group.unit && qs.length !== group.unit) continue // nhóm bài đọc không đủ số câu → không dùng cho đề cố định
    const ordered = [...qs].sort((a, b) => itemNo(a.id) - itemNo(b.id))
    units.push({ key, ids: ordered.map((q) => q.id), difficulty: ordered.reduce((s, q) => s + q.difficulty, 0) / ordered.length })
  }
  return units
}

/** Lấy N đơn vị trải đều độ khó: xáo theo seed, sắp theo độ khó, chọn cách quãng. */
function stratifiedPick(units: Unit[], n: number, seed: string): Unit[] {
  const sorted = seededShuffle(units, seed).sort((a, b) => a.difficulty - b.difficulty)
  if (n >= sorted.length) return sorted
  const picked: Unit[] = []
  for (let i = 0; i < n; i++) picked.push(sorted[Math.floor((i * sorted.length) / n)]!)
  return picked
}

function orderForm(subject: Subject, perGroup: Unit[][], seed: string): string[] {
  if (subject === 'law') return seededShuffle(perGroup.flat().flatMap((u) => u.ids), seed + ':order')
  // Tiếng Anh: giữ thứ tự phần (ngữ pháp → từ vựng → lỗi sai → đọc → điền từ); passage giữ nguyên thứ tự câu.
  return perGroup.flatMap((units, i) => seededShuffle(units, `${seed}:g${i}`).flatMap((u) => u.ids))
}

/**
 * Sinh thêm đề cố định từ câu VERIFIED chưa dùng ở đề nào. Không bao giờ sửa đề đã có.
 * Chỉ tạo khi đủ câu cho TOÀN BỘ phân bổ blueprint; thiếu thì trả về [] để không phát hành đề thiếu chuẩn.
 */
export function buildNewForms(subject: Subject, bank: Question[], existing: ExamForm[], opts: { max: number; prefix: string; createdAt: string }): ExamForm[] {
  const bp = BLUEPRINTS[subject]
  const used = new Set(existing.filter((f) => f.subject === subject).flatMap((f) => f.questionIds))
  const fresh = bank.filter((q) => !used.has(q.id))
  const per = bp.groups.map((g) => ({ g, units: unitsOf(fresh, g), need: g.perForm / (g.unit ?? 1) }))
  const possible = Math.min(...per.map((p) => Math.floor(p.units.length / p.need)))
  const startIndex = existing.filter((f) => f.subject === subject).length
  const count = Math.max(0, Math.min(possible, opts.max - startIndex))
  if (!count) return []
  const pickedPerGroup = per.map((p, gi) => stratifiedPick(p.units, p.need * count, `${subject}:${startIndex}:${gi}`))
  const forms: ExamForm[] = []
  for (let k = 0; k < count; k++) {
    const id = `${opts.prefix}-${String(startIndex + k + 1).padStart(2, '0')}`
    const seed = `${id}@1`
    const perGroup = pickedPerGroup.map((units) => units.filter((_, i) => i % count === k))
    forms.push({ id, subject, version: 1, blueprintVersion: bp.version, seed, createdAt: opts.createdAt, questionIds: orderForm(subject, perGroup, seed) })
  }
  return forms
}

/** Đề luyện ngẫu nhiên theo blueprint từ toàn bộ ngân hàng VERIFIED — KHÔNG tính là đề độc lập. */
export function randomForm(subject: Subject, bank: Question[], seed: string): string[] | null {
  const bp = BLUEPRINTS[subject]
  const perGroup: Unit[][] = []
  for (const g of bp.groups) {
    const units = unitsOf(bank, g)
    const need = g.perForm / (g.unit ?? 1)
    if (units.length < need) return null
    perGroup.push(seededShuffle(units, `${seed}:${g.id}`).slice(0, need))
  }
  return orderForm(subject, perGroup, seed)
}

/** Kiểm tra một đề: đúng tổng số câu, đúng phân bổ, không trùng, chỉ câu VERIFIED, passage không bị tách. */
export function validateForm(form: ExamForm, byId: Map<string, Question>): string[] {
  const errs: string[] = []
  const bp = BLUEPRINTS[form.subject]
  if (form.questionIds.length !== bp.total) errs.push(`${form.id}: ${form.questionIds.length}/${bp.total} câu`)
  if (new Set(form.questionIds).size !== form.questionIds.length) errs.push(`${form.id}: trùng câu`)
  const qs = form.questionIds.map((id) => byId.get(id))
  if (qs.some((q) => !q)) errs.push(`${form.id}: có câu không tồn tại`)
  for (const q of qs) if (q && q.status !== 'VERIFIED') errs.push(`${form.id}: ${q.id} chưa VERIFIED`)
  for (const g of bp.groups) {
    const n = qs.filter((q) => q && g.topics.includes(q.topic)).length
    if (n !== g.perForm) errs.push(`${form.id}: nhóm ${g.id} có ${n}/${g.perForm}`)
  }
  // Passage: các câu cùng groupId phải liền nhau và đủ nhóm
  const groups = new Map<string, number[]>()
  qs.forEach((q, i) => { if (q?.groupId) groups.set(q.groupId, [...(groups.get(q.groupId) ?? []), i]) })
  for (const [gid, idx] of groups) {
    if (idx[idx.length - 1]! - idx[0]! !== idx.length - 1) errs.push(`${form.id}: nhóm ${gid} bị tách`)
    const all = [...byId.values()].filter((q) => q.groupId === gid).length
    if (all !== idx.length) errs.push(`${form.id}: nhóm ${gid} thiếu câu`)
  }
  return errs
}
