import { type ReactNode, useEffect, useId, useRef, useState, createContext, useContext, useCallback } from 'react'
import { Icon, type IconName } from './icons'
import { useSaveStatus } from '../lib/store'
import { formatDateTime } from '../lib/text'
import type { ModuleAvailability, LessonStatus } from '../content/types'
import { AVAILABILITY_LABEL } from '../content/modules'
import { LESSON_STATUS_LABEL } from '../content'
import { useSync } from '../lib/syncRunner'

export function SaveIndicator() {
  const s = useSaveStatus()
  const sv = useSync()
  const text =
    s.state === 'loading' ? 'Đang tải…' : s.state === 'saving' ? 'Đang lưu…' : s.state === 'saved' ? (sv.state ? (sv.phase === 'syncing' ? 'Đang đồng bộ…' : sv.phase === 'ok' || sv.phase === 'idle' ? 'Đã lưu · đồng bộ bật' : 'Đã lưu · chưa đồng bộ được') : 'Đã lưu trên máy này') : s.message
  return (
    <span className="save" data-state={s.state} role="status" aria-live="polite" title={s.state === 'saved' ? formatDateTime(s.at) : undefined}>
      <span className="dot" aria-hidden="true" />
      {text}
    </span>
  )
}

export function AvailabilityBadge({ a }: { a: ModuleAvailability }) {
  const cls = a === 'learnable' ? 'badge-learn' : a === 'in-progress' ? 'badge-progress' : 'badge-none'
  return <span className={`badge ${cls}`}>{AVAILABILITY_LABEL[a]}</span>
}

export function LessonStatusBadge({ s }: { s: LessonStatus }) {
  const cls = s === 'ready' ? 'badge-learn' : s === 'needs-source-review' ? 'badge-review' : 'badge-none'
  return <span className={`badge ${cls}`}>{LESSON_STATUS_LABEL[s]}</span>
}

export const SimBadge = () => <span className="badge badge-sim badge-plain">Tình huống giả định</span>

export function Notice({ kind = 'info', icon, children }: { kind?: 'info' | 'review' | 'ok' | 'danger'; icon?: IconName; children: ReactNode }) {
  const cls = kind === 'review' ? 'notice-review' : kind === 'ok' ? 'notice-ok' : kind === 'danger' ? 'notice-danger' : ''
  return (
    <div className={`notice ${cls}`} role={kind === 'danger' ? 'alert' : undefined}>
      <Icon name={icon ?? (kind === 'review' || kind === 'danger' ? 'alert' : kind === 'ok' ? 'check' : 'info')} />
      <div>{children}</div>
    </div>
  )
}

export function Empty({ icon = 'info', title, children }: { icon?: IconName; title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <Icon name={icon} />
      <p style={{ fontWeight: 600, marginBottom: 6 }}>{title}</p>
      {children}
    </div>
  )
}

export function TextField({ label, value, onChange, hint, multiline, placeholder, rows, error, type = 'text', id: idProp, inputMode }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string; multiline?: boolean; placeholder?: string; rows?: number; error?: string | null; type?: string; id?: string; inputMode?: 'text' | 'numeric' | 'decimal'
}) {
  const auto = useId()
  const id = idProp ?? auto
  const hintId = hint ? `${id}-hint` : undefined
  const errId = error ? `${id}-err` : undefined
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea id={id} className="textarea" value={value} rows={rows ?? 3} placeholder={placeholder} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} className="input" type={type} value={value} placeholder={placeholder} inputMode={inputMode} aria-invalid={error ? true : undefined} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <span id={hintId} className="hint">{hint}</span>}
      {error && <span id={errId} className="field-error">{error}</span>}
    </div>
  )
}

export function SelectField<T extends string>({ label, value, onChange, options, hint }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; hint?: string }) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="select" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {hint && <span className="hint">{hint}</span>}
    </div>
  )
}

/** Hộp thoại xác nhận dùng <dialog> gốc (bẫy focus, Esc để đóng). */
export function ConfirmDialog({ open, title, children, confirmLabel = 'Xác nhận', danger, onConfirm, onCancel }: {
  open: boolean; title: string; children?: ReactNode; confirmLabel?: string; danger?: boolean; onConfirm: () => void; onCancel: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal?.()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="dlg" aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onCancel() }}>
      <div className="dlg-body">
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
      <div className="dlg-actions">
        <button className="btn" onClick={onCancel} autoFocus>Hủy</button>
        <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  )
}

export function PromptDialog({ open, title, label, initial, onSubmit, onCancel, confirmLabel = 'Lưu' }: { open: boolean; title: string; label: string; initial: string; onSubmit: (v: string) => void; onCancel: () => void; confirmLabel?: string }) {
  const [v, setV] = useState(initial)
  useEffect(() => { if (open) setV(initial) }, [open, initial])
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal?.()
    if (!open && d.open) d.close()
  }, [open])
  const err = v.trim() ? null : 'Không được để trống.'
  return (
    <dialog ref={ref} className="dlg" onCancel={(e) => { e.preventDefault(); onCancel() }}>
      <form method="dialog" onSubmit={(e) => { e.preventDefault(); if (!err) onSubmit(v.trim()) }}>
        <div className="dlg-body">
          <h2>{title}</h2>
          <TextField label={label} value={v} onChange={setV} error={err} />
        </div>
        <div className="dlg-actions">
          <button type="button" className="btn" onClick={onCancel}>Hủy</button>
          <button type="submit" className="btn btn-primary" disabled={!!err}>{confirmLabel}</button>
        </div>
      </form>
    </dialog>
  )
}

// ---------- Toast ----------
const ToastCtx = createContext<(msg: string) => void>(() => {})
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const show = useCallback((m: string) => {
    setMsg(m)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setMsg(null), 3200)
  }, [])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div aria-live="polite" role="status" className="sr-only">{msg}</div>
      {msg && <div className="toast" aria-hidden="true">{msg}</div>}
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)

export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
    refs.current[n]?.focus()
    onChange(tabs[n].id)
  }
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map((t, i) => (
        <button key={t.id} ref={(el) => { refs.current[i] = el }} role="tab" className="tab" aria-selected={value === t.id} tabIndex={value === t.id ? 0 : -1} onClick={() => onChange(t.id)} onKeyDown={(e) => onKeyDown(e, i)}>
          {t.label}
        </button>
      ))}
    </div>
  )
  function onKeyDown(e: React.KeyboardEvent, i: number) { onKey(e, i) }
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (mở trong tab mới)</span>
      <span style={{ display: 'inline-block', width: 14, height: 14, marginLeft: 4, verticalAlign: '-2px' }}><Icon name="external" size={14} /></span>
    </a>
  )
}

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · SanSan` : 'SanSan - Journalism & Broadcast Studio'
  }, [title])
}
