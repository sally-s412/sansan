import { store, useData } from './store'
import { type AppData, type BookmarkKind, type Project, newProject } from './schema'
import { recordQuiz } from './progress'
import { nowIso, uid } from './text'
import { buildSampleProject } from '../content/sampleProject'

const ensure = (d: AppData, lessonId: string) => (d.progress[lessonId] ??= { lessonId, reviewCount: 0 })

export const actions = {
  markRead(lessonId: string) {
    store.update((d) => { ensure(d, lessonId).readAt ??= nowIso() })
  },
  unmarkRead(lessonId: string) {
    store.update((d) => { if (d.progress[lessonId]) delete d.progress[lessonId].readAt })
  },
  saveQuiz(lessonId: string, score: number, total: number, answers: number[]) {
    store.update((d) => { d.progress[lessonId] = recordQuiz(d.progress[lessonId], lessonId, score, total, answers, nowIso()) })
  },
  markReviewed(lessonId: string) {
    store.update((d) => {
      const p = ensure(d, lessonId)
      p.reviewedAt = nowIso()
      p.reviewCount += 1
    })
  },
  // Notes
  addNote(lessonId?: string, title = '', body = ''): string {
    const id = uid('note')
    const now = nowIso()
    store.update((d) => void d.notes.unshift({ id, lessonId, title, body, createdAt: now, updatedAt: now }))
    return id
  },
  updateNote(id: string, patch: { title?: string; body?: string }) {
    store.update((d) => {
      const n = d.notes.find((x) => x.id === id)
      if (n) Object.assign(n, patch, { updatedAt: nowIso() })
    })
  },
  deleteNote(id: string) {
    store.update((d) => { d.notes = d.notes.filter((n) => n.id !== id) })
  },
  // Bookmarks
  toggleBookmark(kind: BookmarkKind, refId: string) {
    store.update((d) => {
      const i = d.bookmarks.findIndex((b) => b.kind === kind && b.refId === refId)
      if (i >= 0) d.bookmarks.splice(i, 1)
      else d.bookmarks.unshift({ id: uid('bm'), kind, refId, createdAt: nowIso() })
    })
  },
  // Submissions
  saveSubmission(lessonId: string, text: string) {
    store.update((d) => {
      const now = nowIso()
      const s = d.submissions.find((x) => x.lessonId === lessonId)
      if (s) Object.assign(s, { text, updatedAt: now })
      else d.submissions.unshift({ id: uid('sub'), lessonId, text, selfAssessment: {}, revealedSample: false, createdAt: now, updatedAt: now })
    })
  },
  submit(lessonId: string) {
    store.update((d) => { ensure(d, lessonId).submittedAt = nowIso() })
  },
  setSelfAssessment(lessonId: string, criterionId: string, level: number) {
    store.update((d) => {
      const s = d.submissions.find((x) => x.lessonId === lessonId)
      if (s) { s.selfAssessment[criterionId] = level; s.updatedAt = nowIso() }
    })
  },
  revealSample(lessonId: string) {
    store.update((d) => {
      const s = d.submissions.find((x) => x.lessonId === lessonId)
      if (s) s.revealedSample = true
    })
  },
  // Projects
  createProject(title: string): string {
    const id = uid('prj')
    store.update((d) => {
      d.projects.unshift(newProject(id, title, nowIso()))
      d.activeProjectId = id
    })
    return id
  },
  createSampleProject(): string {
    const id = uid('prj')
    store.update((d) => {
      d.projects.unshift(buildSampleProject(id, nowIso()))
      d.activeProjectId = id
    })
    return id
  },
  importProject(p: Project): string {
    const id = uid('prj')
    store.update((d) => {
      d.projects.unshift({ ...p, id, title: d.projects.some((x) => x.title === p.title) ? `${p.title} (nhập)` : p.title, updatedAt: nowIso() })
      d.activeProjectId = id
    })
    return id
  },
  duplicateProject(id: string) {
    store.update((d) => {
      const p = d.projects.find((x) => x.id === id)
      if (!p) return
      const nid = uid('prj')
      d.projects.unshift({ ...structuredClone(p), id: nid, title: `${p.title} (bản sao)`, createdAt: nowIso(), updatedAt: nowIso(), snapshots: [] })
      d.activeProjectId = nid
    })
  },
  renameProject(id: string, title: string) {
    store.update((d) => {
      const p = d.projects.find((x) => x.id === id)
      if (p) { p.title = title; p.updatedAt = nowIso() }
    })
  },
  deleteProject(id: string) {
    store.update((d) => {
      d.projects = d.projects.filter((p) => p.id !== id)
      if (d.activeProjectId === id) d.activeProjectId = d.projects[0]?.id ?? null
    })
  },
  setActiveProject(id: string) {
    store.update((d) => { d.activeProjectId = id })
  },
  updateProject(id: string, recipe: (p: Project) => void) {
    store.update((d) => {
      const p = d.projects.find((x) => x.id === id)
      if (p) { recipe(p); p.updatedAt = nowIso() }
    })
  },
  snapshotProject(id: string, label: string) {
    store.update((d) => {
      const p = d.projects.find((x) => x.id === id)
      if (!p) return
      const { snapshots: _omit, ...rest } = p
      void _omit
      p.snapshots.unshift({ id: uid('snap'), at: nowIso(), label, data: JSON.stringify(rest) })
      p.snapshots = p.snapshots.slice(0, 20)
    })
  },
  restoreSnapshot(id: string, snapId: string) {
    store.update((d) => {
      const i = d.projects.findIndex((x) => x.id === id)
      if (i < 0) return
      const p = d.projects[i]
      const s = p.snapshots.find((x) => x.id === snapId)
      if (!s) return
      const restored = JSON.parse(s.data) as Omit<Project, 'snapshots'>
      d.projects[i] = { ...restored, id: p.id, snapshots: p.snapshots, updatedAt: nowIso() }
    })
  },
  // Scenarios
  startScenario(scenarioId: string): string {
    const id = uid('run')
    store.update((d) => void d.scenarioRuns.unshift({ id, scenarioId, steps: [], startedAt: nowIso() }))
    return id
  },
  chooseInScenario(runId: string, nodeId: string, choiceId: string, finished: boolean) {
    store.update((d) => {
      const r = d.scenarioRuns.find((x) => x.id === runId)
      if (!r) return
      r.steps.push({ nodeId, choiceId })
      if (finished) r.completedAt = nowIso()
    })
  },
  // Onboarding
  setOnboarding(patch: Partial<AppData['onboarding']>) {
    store.update((d) => { Object.assign(d.onboarding, patch) })
  },
  resetAll() {
    store.update((d) => {
      const fresh: AppData = { ...d, progress: {}, notes: [], bookmarks: [], submissions: [], scenarioRuns: [], projects: [], activeProjectId: null, onboarding: { done: false, skipped: false, goal: '', background: '', hoursPerWeek: '', pathId: '' } }
      Object.assign(d, fresh)
      delete d.examPrep
    })
  },
}

export function useActiveProject(): Project | null {
  const projects = useData((d) => d.projects)
  const active = useData((d) => d.activeProjectId)
  return projects.find((p) => p.id === active) ?? null
}
