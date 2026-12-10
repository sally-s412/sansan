/**
 * Mô hình nội dung của SanSan. Nội dung tách khỏi UI; mọi ID phải duy nhất
 * và được kiểm tra bởi src/content/validate.ts.
 */

export type SourceKind =
  | 'curriculum' // trang chương trình đào tạo / mô tả học phần
  | 'course-description'
  | 'tutorial'
  | 'professional-standard' // chuẩn nghề của hãng tin / đài
  | 'job-profile'
  | 'policy' // chính sách tái sử dụng / bản quyền
  | 'course-catalog'
  | 'institution'
  | 'law'

/** Trạng thái truy cập nguồn ở lần kiểm tra gần nhất. */
export type AccessStatus =
  | 'verified' // đã mở và đọc nội dung
  | 'not-accessed' // chưa truy cập được (mạng chặn / lỗi) – KHÔNG dùng làm căn cứ cho khẳng định chi tiết
  | 'listed-only' // mới chỉ có trong danh sách nghiên cứu, chưa thử mở

export interface Source {
  id: string
  title: string
  organization: string
  url: string
  kind: SourceKind
  language: 'vi' | 'en'
  publishedOn?: string // chỉ điền khi trang ghi rõ
  /** Ngày nguồn được tìm thấy trong đợt nghiên cứu ban đầu (theo brief). */
  initialResearchDate?: string
  /** Ngày THỰC SỰ mở và đọc nguồn. null nếu chưa đọc được. */
  checkedAt: string | null
  accessStatus: AccessStatus
  /** Lần thử truy cập gần nhất và kết quả (để minh bạch). */
  lastAttempt?: { date: string; result: string }
  usageRights: string
  geographicContext: string
  /** Được dùng để làm gì trong app. */
  intendedUse: string
  limitations: string
}

/** Liên kết một ý / đoạn cụ thể với nguồn. */
export interface SourceReference {
  sourceId: string
  /** Ý cụ thể nguồn dự kiến hỗ trợ. */
  supports: string
  /** Đã đối chiếu nội dung nguồn với ý này chưa. */
  verified: boolean
}

export type LessonStatus = 'draft' | 'ready' | 'needs-source-review'

export interface Term {
  id: string
  term: string
  en?: string
  definition: string
}

export interface QuizQuestion {
  id: string
  prompt: string
  options: string[]
  answer: number
  explanation: string
}

export interface LessonSection {
  id: string
  heading: string
  /** Đoạn văn; dòng bắt đầu bằng "- " được hiển thị là danh sách. */
  body: string[]
  refs?: SourceReference[]
}

export interface Lesson {
  id: string
  moduleId: string
  order: number
  title: string
  summary: string
  status: LessonStatus
  version: string
  updatedAt: string
  /** Phút ước tính: đọc + quiz + bài tập (tính trong validate). */
  estimate: { readMin: number; practiceMin: number }
  level: 'nen-tang' | 'trung-cap'
  prerequisites: string[]
  objectives: string[]
  /** Khung trả lời: học gì, dùng lúc nào, ai làm, phối hợp, đầu vào/ra, ai duyệt. */
  context: {
    when: string
    who: string
    collaborators: string
    inputs: string
    outputs: string
    approver: string
  }
  sections: LessonSection[]
  terms: Term[]
  example: { title: string; label: 'gia-dinh'; scenario: string; analysis: string[] }
  mistakes: string[]
  quiz: QuizQuestion[]
  exercise: { prompt: string; steps: string[]; toolPath: string; rubricId: string; sampleAnswer: string }
  reviewQuestions: string[]
  references: SourceReference[]
  relatedRoles: string[]
}

export type ModuleAvailability = 'learnable' | 'in-progress' | 'needs-sources'

export interface Module {
  id: string
  code: string
  title: string
  en: string
  description: string
  availability: ModuleAvailability
  prerequisites: string[]
  outcomes: string[]
  /** Dàn bài dự kiến (chưa phải bài học). */
  outline: string[]
  topics: string[]
  mappingRefs: SourceReference[]
  note?: string
}

export interface LearningPath {
  id: string
  title: string
  audience: string
  goal: string
  steps: { moduleId: string; why: string }[]
  recommendedLessons: string[]
}

export interface Role {
  id: string
  name: string
  en: string
  group: string
  purpose: string
  responsibilities: string[]
  worksWith: string[]
  inputs: string[]
  outputs: string[]
  notes: string
  linkedLessons: string[]
  refs: SourceReference[]
}

export interface WorkflowStep {
  id: string
  title: string
  purpose: string
  responsibleRole: string
  collaborators: string[]
  approver?: string
  inputs: string[]
  outputs: string[]
  checklist: string[]
  commonRisks: string[]
  reworkPath?: string
  linkedLessons: string[]
  linkedTemplates: string[]
  /** Sản phẩm mẫu giả định đang ở đâu tại bước này. */
  sampleState: string
  refs: SourceReference[]
}

export interface Workflow {
  id: string
  title: string
  kind: 'news' | 'talkshow' | 'live' | 'digital'
  summary: string
  sampleProduct: string
  distinctNote: string
  steps: WorkflowStep[]
}

export interface ScenarioChoice {
  id: string
  label: string
  consequence: string
  reasoning: string
  quality: 'manh' | 'chap-nhan' | 'rui-ro'
  next?: string
}

export interface ScenarioNode {
  id: string
  situation: string
  documents?: { title: string; body: string }[]
  choices: ScenarioChoice[]
}

export interface Scenario {
  id: string
  title: string
  label: 'gia-dinh'
  brief: string
  role: string
  start: string
  nodes: ScenarioNode[]
  debrief: { principles: string[]; discussion: string[]; linkedLessons: string[] }
}

export interface RubricCriterion {
  id: string
  name: string
  levels: [string, string, string] // 1 Cần cải thiện · 2 Đạt · 3 Tốt
}

export interface Rubric {
  id: string
  title: string
  criteria: RubricCriterion[]
}

export interface Template {
  id: string
  title: string
  description: string
  toolPath: string
}
