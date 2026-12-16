import type { ExamPrep } from './examState'
/** Lược đồ dữ liệu người học (lưu IndexedDB) + kiểm tra khi import + migration. */

export const SCHEMA_VERSION = 1
export const APP_ID = 'sansan-studio'

export type FactStatus = 'chua-kiem-tra' | 'dang-xac-minh' | 'da-xac-nhan' | 'mau-thuan' | 'khong-the-xac-minh'
export const FACT_STATUS_LABEL: Record<FactStatus, string> = {
  'chua-kiem-tra': 'Chưa kiểm tra',
  'dang-xac-minh': 'Đang xác minh',
  'da-xac-nhan': 'Đã xác nhận',
  'mau-thuan': 'Mâu thuẫn',
  'khong-the-xac-minh': 'Không thể xác minh',
}

export interface LessonProgress {
  lessonId: string
  readAt?: string
  quiz?: { attempts: number; lastScore: number; total: number; lastAt: string; answers: number[]; bestScore: number }
  submittedAt?: string
  reviewedAt?: string
  reviewCount: number
}

export interface Note { id: string; lessonId?: string; title: string; body: string; createdAt: string; updatedAt: string }
export type BookmarkKind = 'lesson' | 'term' | 'role' | 'source' | 'workflow'
export interface Bookmark { id: string; kind: BookmarkKind; refId: string; createdAt: string }
export interface Submission {
  id: string
  lessonId: string
  text: string
  selfAssessment: Record<string, number>
  revealedSample: boolean
  createdAt: string
  updatedAt: string
}
export interface ScenarioRun { id: string; scenarioId: string; steps: { nodeId: string; choiceId: string }[]; startedAt: string; completedAt?: string }

export interface Pitch { problem: string; audience: string; angle: string; newsValue: string; evidence: string; characters: string; visuals: string; risks: string }
export interface FactRow { id: string; claim: string; source: string; evidence: string; status: FactStatus; conflict: string; todo: string; owner: string; due: string }
export interface InterviewQ { id: string; question: string; followUp: string }
export interface Interview { id: string; interviewee: string; goal: string; materials: string; questions: InterviewQ[] }
export interface Shot { id: string; size: string; content: string; purpose: string; audio: string; durationText: string; source: string; mustHave: boolean; note: string }
export type ScriptKind = 'VO' | 'SOT' | 'NAT' | 'STANDUP' | 'GFX'
export interface ScriptRow { id: string; visual: string; audio: string; kind: ScriptKind; durationText: string; cg: string; source: string }
export type RundownStatus = 'chua-san-sang' | 'san-sang' | 'da-phat'
export type RundownFlex = 'co-dinh' | 'co-gian' | 'cat-duoc'
export interface RundownItem { id: string; slug: string; type: string; plannedText: string; actualText: string; owner: string; cue: string; status: RundownStatus; flex: RundownFlex }
export interface Rundown { title: string; targetText: string; startClock: string; items: RundownItem[] }
export interface Task { id: string; name: string; owner: string; start: string; end: string; dependsOn: string[]; status: 'chua' | 'dang' | 'xong' }
export interface Risk { id: string; description: string; likelihood: 'thap' | 'vua' | 'cao'; impact: 'thap' | 'vua' | 'cao'; mitigation: string; owner: string }
export interface BudgetLine { id: string; item: string; qty: string; unitCost: string; note: string }
export interface Plan { airDate: string; tasks: Task[]; risks: Risk[]; budget: BudgetLine[]; contingencyPct: string }
export interface ReviewCheck { ok: boolean | null; note: string }
export interface Snapshot { id: string; at: string; label: string; data: string }

export interface Project {
  id: string
  title: string
  isSample: boolean
  createdAt: string
  updatedAt: string
  pitch: Pitch
  facts: FactRow[]
  interviews: Interview[]
  shots: Shot[]
  script: ScriptRow[]
  scriptTargetText: string
  readingRate: string // âm tiết/giây
  rundown: Rundown
  plan: Plan
  review: Record<string, ReviewCheck>
  snapshots: Snapshot[]
}

export interface Onboarding { done: boolean; skipped: boolean; goal: string; background: string; hoursPerWeek: string; pathId: string; placement?: { score: number; total: number; at: string } }

export interface AppData {
  app: typeof APP_ID
  schemaVersion: number
  progress: Record<string, LessonProgress>
  notes: Note[]
  bookmarks: Bookmark[]
  submissions: Submission[]
  scenarioRuns: ScenarioRun[]
  projects: Project[]
  activeProjectId: string | null
  onboarding: Onboarding
  examPrep?: ExamPrep
}

export const emptyOnboarding = (): Onboarding => ({ done: false, skipped: false, goal: '', background: '', hoursPerWeek: '', pathId: '' })

export const emptyData = (): AppData => ({
  app: APP_ID,
  schemaVersion: SCHEMA_VERSION,
  progress: {},
  notes: [],
  bookmarks: [],
  submissions: [],
  scenarioRuns: [],
  projects: [],
  activeProjectId: null,
  onboarding: emptyOnboarding(),
})

export const emptyPitch = (): Pitch => ({ problem: '', audience: '', angle: '', newsValue: '', evidence: '', characters: '', visuals: '', risks: '' })

export const newProject = (id: string, title: string, now: string): Project => ({
  id,
  title,
  isSample: false,
  createdAt: now,
  updatedAt: now,
  pitch: emptyPitch(),
  facts: [],
  interviews: [],
  shots: [],
  script: [],
  scriptTargetText: '3:00',
  readingRate: '2.5',
  rundown: { title: 'Bản tin', targetText: '15:00', startClock: '19:00:00', items: [] },
  plan: { airDate: '', tasks: [], risks: [], budget: [], contingencyPct: '10' },
  review: {},
  snapshots: [],
})

// ---------- Kiểm tra cấu trúc (không dùng thư viện) ----------
type Check = (v: unknown, path: string, errs: string[]) => void
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const str: Check = (v, p, e) => { if (typeof v !== 'string') e.push(`${p}: cần chuỗi`) }
const optStr: Check = (v, p, e) => { if (v !== undefined && typeof v !== 'string') e.push(`${p}: cần chuỗi`) }
const bool: Check = (v, p, e) => { if (typeof v !== 'boolean') e.push(`${p}: cần true/false`) }
const num: Check = (v, p, e) => { if (typeof v !== 'number' || !Number.isFinite(v)) e.push(`${p}: cần số`) }
const oneOf = (vals: readonly string[]): Check => (v, p, e) => { if (typeof v !== 'string' || !vals.includes(v)) e.push(`${p}: giá trị không hợp lệ`) }
const arr = (item: Check, max = 5000): Check => (v, p, e) => {
  if (!Array.isArray(v)) return void e.push(`${p}: cần mảng`)
  if (v.length > max) return void e.push(`${p}: quá nhiều phần tử`)
  v.forEach((x, i) => item(x, `${p}[${i}]`, e))
}
const obj = (shape: Record<string, Check>): Check => (v, p, e) => {
  if (!isObj(v)) return void e.push(`${p}: cần object`)
  for (const [k, c] of Object.entries(shape)) c(v[k], `${p}.${k}`, e)
}
const record = (item: Check): Check => (v, p, e) => {
  if (!isObj(v)) return void e.push(`${p}: cần object`)
  for (const [k, x] of Object.entries(v)) item(x, `${p}.${k}`, e)
}
const nullable = (c: Check): Check => (v, p, e) => { if (v !== null) c(v, p, e) }

const projectCheck = obj({
  id: str, title: str, isSample: bool, createdAt: str, updatedAt: str,
  pitch: obj({ problem: str, audience: str, angle: str, newsValue: str, evidence: str, characters: str, visuals: str, risks: str }),
  facts: arr(obj({ id: str, claim: str, source: str, evidence: str, status: oneOf(Object.keys(FACT_STATUS_LABEL)), conflict: str, todo: str, owner: str, due: str })),
  interviews: arr(obj({ id: str, interviewee: str, goal: str, materials: str, questions: arr(obj({ id: str, question: str, followUp: str })) })),
  shots: arr(obj({ id: str, size: str, content: str, purpose: str, audio: str, durationText: str, source: str, mustHave: bool, note: str })),
  script: arr(obj({ id: str, visual: str, audio: str, kind: oneOf(['VO', 'SOT', 'NAT', 'STANDUP', 'GFX']), durationText: str, cg: str, source: str })),
  scriptTargetText: str,
  readingRate: str,
  rundown: obj({ title: str, targetText: str, startClock: str, items: arr(obj({ id: str, slug: str, type: str, plannedText: str, actualText: str, owner: str, cue: str, status: oneOf(['chua-san-sang', 'san-sang', 'da-phat']), flex: oneOf(['co-dinh', 'co-gian', 'cat-duoc']) })) }),
  plan: obj({
    airDate: str,
    tasks: arr(obj({ id: str, name: str, owner: str, start: str, end: str, dependsOn: arr(str), status: oneOf(['chua', 'dang', 'xong']) })),
    risks: arr(obj({ id: str, description: str, likelihood: oneOf(['thap', 'vua', 'cao']), impact: oneOf(['thap', 'vua', 'cao']), mitigation: str, owner: str })),
    budget: arr(obj({ id: str, item: str, qty: str, unitCost: str, note: str })),
    contingencyPct: str,
  }),
  review: record(obj({ ok: (v, p, e) => { if (v !== null && typeof v !== 'boolean') e.push(`${p}: cần true/false/null`) }, note: str })),
  snapshots: arr(obj({ id: str, at: str, label: str, data: str }), 50),
})

const examSubject = oneOf(['law', 'english'])
const examMode = oneOf(['practice', 'exam'])
const examAnswer: Check = (v,p,e) => { if(typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > 3) e.push(`${p}: đáp án không hợp lệ`) }
const opt = (c: Check): Check => (v, p, e) => { if (v !== undefined) c(v, p, e) }
const optNullNum: Check = (v, p, e) => { if (v !== undefined && v !== null) num(v, p, e) }
const examKind = opt(oneOf(['study', 'mock', 'random', 'review']))
const examSession = obj({ id:str, subject:examSubject, mode:examMode, title:str, questionIds:arr(str, 200), answers:record(examAnswer), checked:arr(str, 200), startedAt:num, deadlineAt:nullable(num), current:num,
  kind:examKind, formId:optStr, flagged:opt(arr(str, 200)), round1Id:optStr })
const examCheck = obj({
  progress:record(obj({attempts:num, correct:num, lastCorrect:bool, lastAt:num})),
  saved:arr(str), active:nullable(examSession),
  attempts:arr(obj({id:str, subject:examSubject, mode:examMode, title:str, questionIds:arr(str,200), answers:record(examAnswer), correct:num, completedAt:num,
    kind:examKind, formId:optStr, startedAt:opt(num), submittedBy:opt(oneOf(['user','timeout'])), round1Id:optStr}), 500),
  writing:record(obj({text:str, startedAt:num, deadlineAt:num, submittedAt:nullable(num), selfScores:record(num), revealed:bool})),
  profile:opt(obj({id:str, englishExempt:(v,p,e)=>{ if(v!==null && typeof v!=='boolean') e.push(`${p}: cần true/false/null`) }, examDate:nullable(str), updatedAt:num})),
  interviews:opt(arr(obj({id:str, questionIds:arr(str,100), answers:record(str), prepStartedAt:num, startedAt:nullable(num), deadlineAt:nullable(num), submittedAt:nullable(num), selfScores:record(num)}), 100)),
  round2:opt(obj({writing:optNullNum, interview:optNullNum, practical:optNullNum})),
})
const dataCheck = obj({
  examPrep: (v,p,e) => { if(v !== undefined) examCheck(v,p,e) },
  app: oneOf([APP_ID]),
  schemaVersion: num,
  progress: record(obj({
    lessonId: str, readAt: optStr, submittedAt: optStr, reviewedAt: optStr, reviewCount: num,
    quiz: (v, p, e) => { if (v !== undefined) obj({ attempts: num, lastScore: num, total: num, lastAt: str, answers: arr(num), bestScore: num })(v, p, e) },
  })),
  notes: arr(obj({ id: str, lessonId: optStr, title: str, body: str, createdAt: str, updatedAt: str })),
  bookmarks: arr(obj({ id: str, kind: oneOf(['lesson', 'term', 'role', 'source', 'workflow']), refId: str, createdAt: str })),
  submissions: arr(obj({ id: str, lessonId: str, text: str, selfAssessment: record(num), revealedSample: bool, createdAt: str, updatedAt: str })),
  scenarioRuns: arr(obj({ id: str, scenarioId: str, steps: arr(obj({ nodeId: str, choiceId: str })), startedAt: str, completedAt: optStr })),
  projects: arr(projectCheck, 200),
  activeProjectId: nullable(str),
  onboarding: obj({ done: bool, skipped: bool, goal: str, background: str, hoursPerWeek: str, pathId: str }),
})

/** Nâng cấp dữ liệu cũ lên SCHEMA_VERSION. Trả null nếu không thể. */
export function migrate(raw: unknown): unknown {
  if (!isObj(raw)) return raw
  const v = typeof raw.schemaVersion === 'number' ? raw.schemaVersion : 0
  let data: Record<string, unknown> = { ...raw }
  if (v < 1) {
    // v0 (bản thử nghiệm nội bộ): chưa có scenarioRuns/onboarding.
    data = { ...emptyData(), ...data, schemaVersion: 1 }
  }
  return data
}

export type ImportResult = { ok: true; data: AppData } | { ok: false; errors: string[] }

/** Kiểm tra một bản backup JSON (chuỗi). Không bao giờ ném lỗi. */
export function parseBackup(text: string, maxBytes = 20 * 1024 * 1024): ImportResult {
  if (text.length > maxBytes) return { ok: false, errors: ['Tệp quá lớn.'] }
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, errors: ['Tệp không phải JSON hợp lệ.'] }
  }
  if (!isObj(raw)) return { ok: false, errors: ['Nội dung không phải bản sao lưu SanSan.'] }
  if (raw.app !== APP_ID) return { ok: false, errors: ['Tệp không phải bản sao lưu của SanSan (thiếu trường app).'] }
  if (typeof raw.schemaVersion !== 'number') return { ok: false, errors: ['Thiếu schemaVersion.'] }
  if (raw.schemaVersion > SCHEMA_VERSION) return { ok: false, errors: [`Bản sao lưu dùng phiên bản dữ liệu ${raw.schemaVersion}, mới hơn app (${SCHEMA_VERSION}). Hãy cập nhật app.`] }
  const migrated = migrate(raw)
  const errs: string[] = []
  dataCheck(migrated, 'data', errs)
  if (errs.length) return { ok: false, errors: errs.slice(0, 12) }
  return { ok: true, data: migrated as AppData }
}

/** Kiểm tra một hồ sơ đơn lẻ (import project). */
export function parseProject(text: string): { ok: true; project: Project } | { ok: false; errors: string[] } {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, errors: ['Tệp không phải JSON hợp lệ.'] }
  }
  if (!isObj(raw) || raw.app !== APP_ID || raw.kind !== 'project') return { ok: false, errors: ['Không phải tệp hồ sơ SanSan.'] }
  const errs: string[] = []
  projectCheck(raw.project, 'project', errs)
  if (errs.length) return { ok: false, errors: errs.slice(0, 12) }
  return { ok: true, project: raw.project as Project }
}
