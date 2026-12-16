import { LAW as LAW_V1 } from './law'
import { LAW_V2 } from './law2'
import { LAW_V3 } from './law3'
import { ENGLISH as ENGLISH_V1 } from './english'
import { ENGLISH_V2 } from './english2'
import { ENGLISH_V3, ENGLISH_HARD } from './english3'
import type { CognitiveType, Difficulty, Question, Subject } from './types'

/** Câu bị gắn NEEDS_REVIEW: chưa đối chiếu được với toàn văn trong đợt rà soát V2 — không vào đề tính điểm. */
export const NEEDS_REVIEW: Record<string, string> = {
  'law-TD-2': 'Hướng dẫn chính thức về Điều 11 NĐ 259/2026 chỉ nêu nội dung, số câu ngoại ngữ do Hội đồng quyết định; chưa đối chiếu được câu chữ “thời gian tối đa 60 phút” với bản ký số. Mốc 60 phút hiện lấy từ thông báo VOV/VTC News 2026.',
}
const LAW_VERIFIED_AT = '2026-12-16'

const RECALL = /bao lâu|bao nhiêu|thời hạn|ngày nào|mấy|tối đa|tối thiểu|hiệu lực từ|năm nào|\d/i
const SCENARIO = /^(Một |Viên chức (đang|đã|có|bị|muốn|đạt|quản lý có|không)|Ứng viên|Khi |Nếu |Thí sinh|Đơn vị có|Do yêu cầu|Phát hiện|Nhận được|Vụ việc|Vi phạm|Sau khi|Quản lý muốn|Hai thí sinh)/

function classify(q: Question): { difficulty: Difficulty; cognitive: CognitiveType } {
  if (q.subject === 'english') {
    if (ENGLISH_HARD.has(q.id)) return { difficulty: 3, cognitive: q.topic === 'error' ? 'apply' : 'concept' }
    if (q.topic === 'reading' && /main idea|mainly|inferred|mean by|closest in meaning/i.test(q.prompt)) return { difficulty: 3, cognitive: 'concept' }
    if (q.topic === 'reading' || q.topic === 'cloze') return { difficulty: 2, cognitive: 'apply' }
    return { difficulty: q.topic === 'error' ? 2 : 1, cognitive: 'apply' }
  }
  if (SCENARIO.test(q.prompt)) return { difficulty: 3, cognitive: 'scenario' }
  if (RECALL.test(q.prompt)) return { difficulty: 1, cognitive: 'recall' }
  return { difficulty: 2, cognitive: 'concept' }
}

function enrich(list: Question[]): Question[] {
  const groupOf = new Map<string, string>()
  return list.map((q) => {
    let groupId: string | undefined
    if (q.passage) {
      const key = `${q.topic}|${q.passage}`
      if (!groupOf.has(key)) groupOf.set(key, `G-${q.id}`)
      groupId = groupOf.get(key)
    }
    const review = NEEDS_REVIEW[q.id]
    return {
      ...q,
      ...classify(q),
      groupId,
      status: review ? 'NEEDS_REVIEW' : 'VERIFIED',
      verifiedAt: q.subject === 'law' && !review ? LAW_VERIFIED_AT : undefined,
    }
  })
}

export const LAW = enrich([...LAW_V1, ...LAW_V2, ...LAW_V3])
export const ENGLISH = enrich([...ENGLISH_V1, ...ENGLISH_V2, ...ENGLISH_V3])
export const QUESTIONS = [...LAW, ...ENGLISH]
export const BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]))
export const bank = (subject: Subject): Question[] => (subject === 'law' ? LAW : ENGLISH)
/** Câu đủ chuẩn vào đề tính điểm. */
export const readyBank = (subject: Subject): Question[] => bank(subject).filter((q) => q.status === 'VERIFIED')
export const SUBJECT_LABEL: Record<Subject, string> = { law: 'Kiến thức chung', english: 'Tiếng Anh' }
