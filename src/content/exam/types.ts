export type Subject = 'law' | 'english'
/** VERIFIED: đã đối chiếu nguồn, được dùng trong đề tính điểm. NEEDS_REVIEW: chỉ để đọc/luyện, không vào đề cố định. */
export type QuestionStatus = 'VERIFIED' | 'NEEDS_REVIEW' | 'SUPERSEDED'
/** Độ khó do người biên soạn ước lượng (1 nhớ, 2 hiểu/vận dụng, 3 tình huống nhiều bước). Không phải số đo thống kê. */
export type Difficulty = 1 | 2 | 3
export type CognitiveType = 'recall' | 'concept' | 'apply' | 'scenario'

export type Question = {
  id: string
  subject: Subject
  topic: string
  reference?: string
  prompt: string
  options: string[]
  answer: number
  explanation: string
  passage?: string
  /** Câu dùng chung một bài đọc/bài điền từ có cùng groupId và không được tách khi trộn đề. */
  groupId?: string
  status: QuestionStatus
  difficulty: Difficulty
  cognitive: CognitiveType
  version: number
  /** Ngày đối chiếu nguồn (YYYY-MM-DD) với câu pháp luật; câu tiếng Anh tự biên soạn để trống. */
  verifiedAt?: string
}

// Stable IDs depend on explicitly assigned item numbers; positions are balanced by item number.
export function question(subject: Subject, topic: string, n: number, reference: string, prompt: string, correct: string, wrong: string[], explanation: string, passage?: string): Question {
  const answer = (n - 1) % 4
  const options = [...wrong]
  options.splice(answer, 0, correct)
  return { id: `${subject}-${topic}-${n}`, subject, topic, reference: reference || undefined, prompt, options, answer, explanation, passage, status: 'VERIFIED', difficulty: 2, cognitive: 'concept', version: 1 }
}
