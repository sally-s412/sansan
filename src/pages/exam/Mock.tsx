import { memo, useEffect, useRef, useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { useDocumentTitle } from '../../components/ui'
import { BY_ID, readyBank } from '../../content/exam'
import { BLUEPRINTS } from '../../content/exam/blueprint'
import { formsOf, randomForm } from '../../content/exam/forms'
import { examActions } from '../../lib/examActions'
import { formatClock, optionOrder, sessionKind, timeLeft, type QuizSession } from '../../lib/examState'
import { ROUND1_PASS } from '../../lib/examScoring'
import { store } from '../../lib/store'
import type { Question, Subject } from '../../content/exam/types'
import { BASE, PageHead, Passage, SimLabel, SUBJECT_LABEL, topicName, useFocusShell, useNow, usePrep, useProfile } from './shared'

const LETTERS = ['A', 'B', 'C', 'D']

/* ---------------- Sảnh thi thử ---------------- */
export function MockLobby() {
  useDocumentTitle('Thi thử')
  const nav = useNavigate()
  const prep = usePrep()
  const { choice } = useProfile()
  const [params, setParams] = useSearchParams()
  const subject: Subject = params.get('mon') === 'english' ? 'english' : 'law'
  const forms = formsOf(subject)
  const bp = BLUEPRINTS[subject]
  const englishExempt = choice?.englishExempt === true
  const doneForms = (formId: string) => prep.attempts.filter((a) => a.formId === formId)

  const guardActive = () => {
    if (!prep.active) return true
    if (prep.active.mode === 'exam') { nav(BASE + '/phong-thi'); return false }
    if (!window.confirm('Bỏ phiên luyện tập đang dở để vào phòng thi?')) return false
    examActions.abandon(prep.active.id)
    return true
  }
  const startForm = (formId: string, round1Id?: string) => { if (guardActive() && examActions.startForm(formId, round1Id)) nav(BASE + '/phong-thi') }
  const startRandom = () => {
    if (!guardActive()) return
    const ids = randomForm(subject, readyBank(subject), crypto.randomUUID())
    const qs = (ids ?? []).map((id) => BY_ID.get(id)).filter((q): q is Question => !!q)
    if (examActions.start(subject, `Đề luyện ngẫu nhiên · ${SUBJECT_LABEL[subject]}`, 'random', qs, 60, { keepOrder: true })) nav(BASE + '/phong-thi')
  }
  const nextForm = (s: Subject) => formsOf(s).find((f) => !prep.attempts.some((a) => a.formId === f.id)) ?? formsOf(s)[0]
  const startRound1 = () => { const f = nextForm('law'); if (f) startForm(f.id, crypto.randomUUID()) }

  return (
    <div className="x-page">
      <PageHead eyebrow="Vòng 1 · Thi thử" title="Thi thử trắc nghiệm" back={{ to: BASE, label: 'Ôn thi' }} lede="Mô phỏng bài thi trên máy tính: 60 câu trong 60 phút, không hiện đáp án hay gợi ý trước khi nộp." />
      <div className="seg" role="group" aria-label="Chọn phần thi">
        {(['law', 'english'] as Subject[]).map((s) => <button key={s} aria-pressed={subject === s} onClick={() => setParams({ mon: s })}>{SUBJECT_LABEL[s]}</button>)}
      </div>

      <section className="x-rules" aria-labelledby="h-rules">
        <h2 id="h-rules">Hướng dẫn làm bài</h2>
        <ul>
          <li>{bp.total} câu, {bp.minutes} phút. Đồng hồ chạy theo hạn nộp cố định — vẫn chạy khi bạn khóa máy, chuyển app hoặc mất mạng.</li>
          <li>Mỗi lựa chọn được lưu ngay trên thiết bị. Tải lại trang hoặc mở lại app sẽ quay về đúng câu đang làm.</li>
          <li>Có thể đánh dấu câu để xem lại và chuyển nhanh bằng bảng số câu.</li>
          <li>Hết giờ, bài được tự động nộp một lần với các đáp án đã chọn. Đã nộp thì không mở lại.</li>
          <li>Ngưỡng mô phỏng: đúng từ {ROUND1_PASS}/{bp.total} câu ở từng phần. Đạt ngưỡng không đồng nghĩa trúng tuyển.</li>
        </ul>
        {subject === 'english' && englishExempt && <p className="small muted">Bạn đã đánh dấu được miễn thi tiếng Anh — phần này chỉ để luyện thêm.</p>}
      </section>

      <section className="x-section" aria-labelledby="h-forms">
        <div className="x-section-head"><h2 id="h-forms">Đề cố định</h2><span className="small muted">{forms.length} đề · mỗi đề {bp.total} câu đã đối chiếu, phân bổ theo ma trận</span></div>
        <div className="x-forms">
          {forms.map((f) => {
            const runs = doneForms(f.id)
            const best = runs.length ? Math.max(...runs.map((r) => r.correct)) : null
            return (
              <article key={f.id} className="x-form">
                <div><h3 className="tnum">Đề {f.id}</h3><p className="small muted">{runs.length ? `Đã làm ${runs.length} lần · cao nhất ${best}/${bp.total}` : 'Chưa làm'}</p></div>
                <button className={`btn ${runs.length ? '' : 'btn-primary'}`} onClick={() => startForm(f.id)}>{runs.length ? 'Làm lại' : 'Bắt đầu'}</button>
              </article>
            )
          })}
          <article className="x-form is-random">
            <div><h3>Đề luyện ngẫu nhiên</h3><p className="small muted">Trộn mới theo ma trận mỗi lần; không phải đề độc lập để so sánh.</p></div>
            <button className="btn" onClick={startRandom}>Tạo đề</button>
          </article>
        </div>
      </section>

      <section className="x-section x-round1" aria-labelledby="h-r1">
        <div><h2 id="h-r1">Mô phỏng đủ vòng 1</h2>
          <p className="small">Hai bài độc lập: Kiến thức chung rồi Tiếng Anh{englishExempt ? ' (bạn đã đánh dấu miễn — chỉ tính Kiến thức chung)' : ''}. Mỗi phần phải đạt riêng, không cộng bù.</p></div>
        <button className="btn btn-primary" onClick={startRound1}>Bắt đầu với Kiến thức chung</button>
      </section>
      <SimLabel />
    </div>
  )
}

/* ---------------- Phòng thi ---------------- */
const Clock = memo(function Clock({ session, onTimeout }: { session: QuizSession; onTimeout: () => void }) {
  const now = useNow(500)
  const left = timeLeft(session.deadlineAt, now) ?? 0
  const fired = useRef(false)
  useEffect(() => { if (left <= 0 && !fired.current) { fired.current = true; onTimeout() } }, [left, onTimeout])
  const warn = left <= 300
  return (
    <span className={`x-clock${warn ? ' is-warn' : ''}`} role="timer" aria-label={`Thời gian còn lại ${formatClock(left)}`}>
      <Icon name="clock" /> <span className="tnum">{formatClock(left)}</span>
    </span>
  )
})

export function MockRoom() {
  const prep = usePrep()
  const nav = useNavigate()
  const s = prep.active
  const [sheet, setSheet] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const lastId = useRef<string | null>(null)
  const done = useRef<string | null>(null)
  useFocusShell(!!s && s.mode === 'exam')
  useDocumentTitle(s ? `Phòng thi · ${s.title}` : 'Phòng thi')
  if (s) lastId.current = s.id

  // Phiên đã nộp ở tab khác (hoặc vừa nộp): chuyển tới kết quả.
  useEffect(() => {
    if (!s && lastId.current && !done.current) { const id = lastId.current; lastId.current = null; nav(`${BASE}/ket-qua/${id}`, { replace: true }) }
  }, [s, nav])

  const submit = (by: 'user' | 'timeout') => {
    const cur = store.get().examPrep?.active
    if (!cur) return
    done.current = cur.id
    const r = examActions.finish(cur.id, by)
    nav(`${BASE}/ket-qua/${r?.id ?? cur.id}${by === 'timeout' ? '?het-gio=1' : ''}`, { replace: true })
  }
  const onTimeout = useRef(() => submit('timeout')).current

  useEffect(() => {
    if (!s || s.mode !== 'exam') return
    const onKey = (e: KeyboardEvent) => {
      if (confirm || sheet || /input|textarea|select/i.test((e.target as HTMLElement)?.tagName ?? '')) return
      const id = s.questionIds[s.current]!
      const order = optionOrder(s.id, id)
      const k = e.key.toLowerCase()
      const idx = ['1', '2', '3', '4'].indexOf(k) >= 0 ? ['1', '2', '3', '4'].indexOf(k) : ['a', 'b', 'c', 'd'].indexOf(k)
      if (idx >= 0 && !e.metaKey && !e.ctrlKey) { examActions.choose(id, order[idx]!); e.preventDefault() }
      else if (e.key === 'ArrowRight') examActions.goto(s.current + 1)
      else if (e.key === 'ArrowLeft') examActions.goto(s.current - 1)
      else if (k === 'f') examActions.toggleFlag(id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [s, confirm, sheet])

  if (!s) return done.current || lastId.current ? null : <Navigate to={BASE + '/thi-thu'} replace />
  if (s.mode !== 'exam') return <Navigate to={BASE + '/luyen'} replace />
  const id = s.questionIds[s.current]!
  const q = BY_ID.get(id)
  if (!q) return <Navigate to={BASE} replace />
  const flagged = s.flagged ?? []
  const answered = s.questionIds.filter((x) => s.answers[x] !== undefined).length
  const unanswered = s.questionIds.length - answered
  const order = optionOrder(s.id, id)
  const isFlagged = flagged.includes(id)
  const code = s.formId ? `Đề ${s.formId}` : sessionKind(s) === 'random' ? 'Đề luyện ngẫu nhiên' : s.title
  // Câu cùng bài đọc: hiển thị vị trí trong nhóm.
  const group = q.groupId ? s.questionIds.filter((x) => BY_ID.get(x)?.groupId === q.groupId) : []

  return (
    <div className="x-room">
      <header className="x-room-head">
        <div className="x-room-title"><span className="x-room-subject">{SUBJECT_LABEL[s.subject]}</span><span className="x-room-code">{code}</span></div>
        <button className="x-room-count" onClick={() => setSheet(true)} aria-label={`${answered}/${s.questionIds.length} câu đã trả lời — mở bảng câu hỏi`}><Icon name="grid" /><span><b className="tnum">{answered}</b>/{s.questionIds.length}<span className="x-hide-sm"> đã trả lời</span></span></button>
        <Clock session={s} onTimeout={onTimeout} />
        <button className="btn btn-primary btn-sm" onClick={() => setConfirm(true)}>Nộp bài</button>
      </header>

      <div className="x-room-body">
        <main className={`x-room-main${q.passage ? ' has-passage' : ''}`} aria-live="polite">
          {q.passage && (
            <section className="x-room-passage" aria-label="Bài đọc">
              <div className="small muted">Dùng cho câu {group.map((x) => s.questionIds.indexOf(x) + 1).join(', ')}</div>
              <Passage text={q.passage} />
            </section>
          )}
          <section className="x-room-q">
            <div className="x-q-meta"><span className="x-qno">Câu <span className="tnum">{s.current + 1}</span></span>{isFlagged && <span className="x-tag x-tag-flag"><Icon name="flagFill" /> Đã đánh dấu</span>}</div>
            <fieldset className="x-options">
              <legend className="x-prompt">{q.prompt}</legend>
              {order.map((oi, pos) => (
                <label key={oi} className={`x-option${s.answers[id] === oi ? ' is-selected' : ''}`}>
                  <input type="radio" name={`q-${id}`} checked={s.answers[id] === oi} onChange={() => examActions.choose(id, oi)} />
                  <span className="x-letter" aria-hidden="true">{LETTERS[pos]}</span>
                  <span className="x-option-text">{q.options[oi]}</span>
                </label>
              ))}
            </fieldset>
            {s.answers[id] !== undefined && <button className="btn btn-ghost btn-sm" onClick={() => examActions.clear(id)}>Bỏ chọn</button>}
            <p className="x-hint-keys x-hide-sm">Phím tắt: 1–4 hoặc A–D chọn đáp án · ← → chuyển câu · F đánh dấu</p>
          </section>
        </main>

        <aside className="x-room-panel" aria-label="Bảng câu hỏi">
          <Palette s={s} onPick={(i) => examActions.goto(i)} />
        </aside>
      </div>

      <footer className="x-room-foot">
        <button className="btn" disabled={s.current === 0} onClick={() => examActions.goto(s.current - 1)} aria-label="Câu trước"><Icon name="arrowLeft" /> Trước</button>
        <button className={`btn${isFlagged ? ' is-on' : ''}`} aria-pressed={isFlagged} onClick={() => examActions.toggleFlag(id)}><Icon name={isFlagged ? 'flagFill' : 'flag'} /> <span>Đánh dấu</span></button>
        <button className="btn btn-primary" disabled={s.current === s.questionIds.length - 1} onClick={() => examActions.goto(s.current + 1)} aria-label="Câu tiếp">Tiếp <Icon name="arrowRight" /></button>
      </footer>

      {sheet && (
        <Sheet title="Bảng câu hỏi" onClose={() => setSheet(false)}>
          <Palette s={s} onPick={(i) => { examActions.goto(i); setSheet(false) }} />
        </Sheet>
      )}
      {confirm && (
        <Sheet title="Nộp bài?" onClose={() => setConfirm(false)} center>
          <p>Bạn đã trả lời <b>{answered}/{s.questionIds.length}</b> câu.</p>
          {unanswered > 0 && <p className="x-warn-text"><Icon name="alert" /> Còn <b>{unanswered}</b> câu chưa trả lời — câu bỏ trống tính là sai.</p>}
          {flagged.length > 0 && <p className="small">Có {flagged.length} câu đang đánh dấu xem lại.</p>}
          <p className="small muted">Sau khi nộp, bài thi được khóa và không thể sửa.</p>
          <div className="row x-sheet-actions">
            <button className="btn" onClick={() => setConfirm(false)} autoFocus>Tiếp tục làm bài</button>
            <button className="btn btn-primary" onClick={() => { setConfirm(false); submit('user') }}>Nộp bài</button>
          </div>
        </Sheet>
      )}
    </div>
  )
}

function Palette({ s, onPick }: { s: QuizSession; onPick: (i: number) => void }) {
  const flagged = s.flagged ?? []
  const answered = s.questionIds.filter((x) => s.answers[x] !== undefined).length
  return (
    <div className="x-palette">
      <ol className="x-palette-grid">
        {s.questionIds.map((qid, i) => {
          const a = s.answers[qid] !== undefined, f = flagged.includes(qid), cur = i === s.current
          const label = `Câu ${i + 1}: ${a ? 'đã trả lời' : 'chưa trả lời'}${f ? ', đã đánh dấu' : ''}${cur ? ', đang xem' : ''}`
          return (
            <li key={qid}>
              <button className={`x-cell${a ? ' is-answered' : ''}${f ? ' is-flagged' : ''}${cur ? ' is-current' : ''}`} aria-label={label} aria-current={cur ? 'step' : undefined} onClick={() => onPick(i)}>
                <span className="tnum">{i + 1}</span>{f && <Icon name="flagFill" />}
              </button>
            </li>
          )
        })}
      </ol>
      <ul className="x-legend">
        <li><span className="x-cell is-answered" aria-hidden="true">✓</span> Đã trả lời ({answered})</li>
        <li><span className="x-cell" aria-hidden="true" /> Chưa trả lời ({s.questionIds.length - answered})</li>
        <li><span className="x-cell is-flagged" aria-hidden="true"><Icon name="flagFill" /></span> Đánh dấu ({flagged.length})</li>
        <li><span className="x-cell is-current" aria-hidden="true" /> Đang xem</li>
      </ul>
      <p className="small muted">{topicName(BY_ID.get(s.questionIds[s.current]!)?.topic ?? '')}</p>
    </div>
  )
}

/** Bottom sheet (mobile) / hộp thoại giữa màn hình, dùng <dialog> để có focus trap và phím Esc. */
export function Sheet({ title, children, onClose, center }: { title: string; children: ReactNode; onClose: () => void; center?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); return () => d?.close() }, [])
  return (
    <dialog ref={ref} className={`x-sheet${center ? ' is-center' : ''}`} onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === ref.current) onClose() }} aria-label={title}>
      <div className="x-sheet-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Đóng"><Icon name="x" /></button></div>
      <div className="x-sheet-body">{children}</div>
    </dialog>
  )
}
