import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { useData } from '../../lib/store'
import { emptyExam, type ExamPrep } from '../../lib/examState'
import { examActions } from '../../lib/examActions'
import { SOURCES } from '../../content/exam/sources'
import { ENGLISH_TOPICS } from '../../content/exam/english'
import { SIMULATION_LABEL } from '../../content/exam/blueprint'
import { profileById } from '../../content/exam/profiles'
import type { Question, Subject } from '../../content/exam/types'

export const BASE = '/on-thi'
const EMPTY = emptyExam()
export const SUBJECT_LABEL: Record<Subject, string> = { law: 'Kiến thức chung', english: 'Tiếng Anh' }
export const SUBJECT_PATH: Record<Subject, string> = { law: '/kien-thuc', english: '/tieng-anh' }
const TOPICS = [...SOURCES.filter((x) => x.status === 'bank').map((x) => ({ id: x.id, name: x.name })), ...ENGLISH_TOPICS]
export const topicName = (id: string) => TOPICS.find((x) => x.id === id)?.name ?? id
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)
export const fmtDate = (n: number) => new Date(n).toLocaleDateString('vi-VN')
export const fmtDateTime = (n: number) => { const d = new Date(n), p = (x: number) => String(x).padStart(2, '0'); return `${p(d.getHours())}:${p(d.getMinutes())}, ${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}` }
export const fmtMinutes = (ms: number) => { const m = Math.max(0, Math.round(ms / 60000)); return m < 60 ? `${m} phút` : `${Math.floor(m / 60)} giờ ${m % 60} phút` }

export const usePrep = (): ExamPrep => useData((d) => d.examPrep ?? EMPTY)
export function useProfile() {
  const prep = usePrep()
  return { choice: prep.profile ?? null, profile: profileById(prep.profile?.id) }
}

/** Đồng hồ chỉ làm render lại thành phần dùng nó (không làm render cả trang). */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), intervalMs); return () => window.clearInterval(t) }, [intervalMs])
  return now
}

/** Ẩn khung điều hướng (sidebar, bottom bar) khi đang trong phòng thi / phòng viết. */
export function useFocusShell(on = true) {
  useEffect(() => {
    if (!on) return
    document.body.classList.add('focus-mode')
    return () => document.body.classList.remove('focus-mode')
  }, [on])
}

export function Meter({ value, label }: { value: number; label?: string }) {
  return <div className="x-meter" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>
}

export function PageHead({ eyebrow, title, lede, back, actions }: { eyebrow?: string; title: string; lede?: ReactNode; back?: { to: string; label: string }; actions?: ReactNode }) {
  return (
    <header className="x-head">
      {back && <Link to={back.to} className="x-back"><Icon name="arrowLeft" /> {back.label}</Link>}
      <div className="x-head-row">
        <div>
          {eyebrow && <div className="eyebrow">{eyebrow}</div>}
          <h1>{title}</h1>
          {lede && <p className="lede">{lede}</p>}
        </div>
        {actions && <div className="row">{actions}</div>}
      </div>
    </header>
  )
}

export const SimLabel = ({ children }: { children?: ReactNode }) => (
  <p className="x-sim"><Icon name="info" /> <span>{children ?? SIMULATION_LABEL}</span></p>
)

export function SourceLink({ q }: { q: Question }) {
  const s = SOURCES.find((x) => x.id === q.topic)
  if (!s) return null
  return (
    <div className="x-source"><Icon name="external" /><span>
      <a href={s.url} target="_blank" rel="noreferrer">{s.name}{q.reference ? ` · ${q.reference}` : ''}</a>
      {s.detailUrl && <> · <a href={s.detailUrl} target="_blank" rel="noreferrer">Hướng dẫn chính thức</a></>}
    </span></div>
  )
}

/** Đáp án + giải thích. Đúng/sai có nhãn chữ và biểu tượng, không chỉ dựa vào màu. */
export function Feedback({ q, selected }: { q: Question; selected: number | undefined }) {
  const ok = selected === q.answer
  return (
    <div className={`x-feedback ${ok ? 'is-ok' : 'is-bad'}`} role="status">
      <p className="x-feedback-title"><Icon name={ok ? 'check' : selected === undefined ? 'info' : 'x'} /> <b>{ok ? 'Chính xác' : selected === undefined ? 'Chưa trả lời' : 'Chưa đúng'}</b></p>
      <p><b>Đáp án:</b> {q.options[q.answer]}</p>
      <p>{q.explanation}</p>
      <SourceLink q={q} />
    </div>
  )
}

export function BookmarkButton({ id, saved }: { id: string; saved: boolean }) {
  return (
    <button className={`btn btn-sm ${saved ? 'is-on' : ''}`} aria-pressed={saved} onClick={() => examActions.toggleSaved(id)}>
      <Icon name={saved ? 'bookmarkFill' : 'bookmark'} /> {saved ? 'Đã lưu' : 'Lưu câu'}
    </button>
  )
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return <div className="x-stat"><span className="x-stat-label">{label}</span><strong className="x-stat-value">{value}</strong>{sub && <span className="x-stat-sub">{sub}</span>}</div>
}

/** Bài đọc/điền từ dùng chung cho nhiều câu. */
export function Passage({ text }: { text: string }) {
  return <div className="x-passage" tabIndex={0} aria-label="Bài đọc">{text.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}</div>
}
