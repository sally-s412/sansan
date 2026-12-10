import { LESSONS } from '../content'
import { GLOSSARY, TEMPLATES } from '../content/catalog'
import { MODULES } from '../content/modules'
import { ROLES } from '../content/roles'
import { WORKFLOWS } from '../content/workflows'
import { SOURCES } from '../content/sources'
import { fold } from './text'

export type ResultType = 'Bài học' | 'Học phần' | 'Thuật ngữ' | 'Vai trò' | 'Mẫu biểu' | 'Quy trình' | 'Nguồn'

export interface SearchDoc {
  type: ResultType
  id: string
  title: string
  subtitle: string
  href: string
  /** văn bản đã chuẩn hóa không dấu */
  haystack: string
  titleFolded: string
}

function doc(type: ResultType, id: string, title: string, subtitle: string, href: string, extra: string[]): SearchDoc {
  return { type, id, title, subtitle, href, titleFolded: fold(title), haystack: fold([title, subtitle, ...extra].join(' ')) }
}

let INDEX: SearchDoc[] | null = null

export function buildIndex(): SearchDoc[] {
  if (INDEX) return INDEX
  INDEX = [
    ...LESSONS.map((l) => doc('Bài học', l.id, l.title, l.summary, `/bai/${l.id}`, [...l.objectives, ...l.terms.map((t) => `${t.term} ${t.en ?? ''}`), ...l.sections.map((s) => s.heading)])),
    ...MODULES.map((m) => doc('Học phần', m.id, `${m.code} · ${m.title}`, m.description, `/lo-trinh/${m.id}`, [m.en, ...m.outline])),
    ...GLOSSARY.map((t) => doc('Thuật ngữ', t.id, t.term, t.en ? `${t.en} — ${t.definition}` : t.definition, `/so-tay/thuat-ngu#${t.id}`, [])),
    ...ROLES.map((r) => doc('Vai trò', r.id, r.name, r.purpose, `/toa-soan/vai-tro/${r.id}`, [r.en, r.group, ...r.responsibilities])),
    ...TEMPLATES.map((t) => doc('Mẫu biểu', t.id, t.title, t.description, t.toolPath, [])),
    ...WORKFLOWS.map((w) => doc('Quy trình', w.id, w.title, w.summary, `/toa-soan?flow=${w.id}`, w.steps.map((s) => s.title))),
    ...SOURCES.map((s) => doc('Nguồn', s.id, s.title, s.organization, `/so-tay/nguon#${s.id}`, [s.id])),
  ]
  return INDEX
}

/** Tìm kiếm không phân biệt dấu; mọi từ trong truy vấn phải xuất hiện. Ưu tiên khớp tiêu đề. */
export function search(query: string, limit = 30): SearchDoc[] {
  const q = fold(query)
  if (!q) return []
  const terms = q.split(' ').filter(Boolean)
  const scored: { d: SearchDoc; s: number }[] = []
  for (const d of buildIndex()) {
    if (!terms.every((t) => d.haystack.includes(t))) continue
    let s = 0
    if (d.titleFolded === q) s += 100
    if (d.titleFolded.startsWith(q)) s += 40
    if (d.titleFolded.includes(q)) s += 20
    s += terms.filter((t) => d.titleFolded.includes(t)).length * 5
    if (d.type === 'Bài học') s += 3
    scored.push({ d, s })
  }
  return scored.sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.d)
}
