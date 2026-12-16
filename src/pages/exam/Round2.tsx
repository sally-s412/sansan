import { memo, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { ConfirmDialog, Empty, useDocumentTitle, useToast } from '../../components/ui'
import { forTrack, INTERVIEW, INTERVIEW_RUBRIC, WRITING, writingById, type InterviewQuestion } from '../../content/exam/round2'
import { OFFICIAL_FORMAT, TRACK_LABEL, type Round2Track } from '../../content/exam/profiles'
import type { WritingTask } from '../../content/exam/writing'
import { examActions } from '../../lib/examActions'
import { formatClock, timeLeft, type WritingDraft } from '../../lib/examState'
import { round2Outcome } from '../../lib/examScoring'
import { download } from '../../lib/exporters'
import { getGradeToken, gradeStatus, requestGrade, type AiGrade } from '../../lib/aiGrade'
import { shuffled } from '../../lib/examState'
import { BASE, fmtDate, PageHead, SimLabel, useFocusShell, useNow, usePrep, useProfile } from './shared'

const TRACKS: Round2Track[] = ['editor', 'reporter', 'radio', 'admin', 'copyright']
const words = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0)

/* ---------------- Tổng quan vòng 2 ---------------- */
export function Round2Hub() {
  useDocumentTitle('Vòng 2 · Nghiệp vụ')
  const prep = usePrep()
  const { profile } = useProfile()
  const [track, setTrack] = useState<Round2Track | 'all'>(profile.round2Available ? profile.track : 'all')
  const list = track === 'all' ? WRITING : forTrack(track)
  const composite = list.filter((t) => t.kind === 'composite')
  const skills = list.filter((t) => t.kind !== 'composite')
  const status = (t: WritingTask) => { const d = prep.writing[t.id]; return !d ? 'Chưa làm' : d.submittedAt ? `Đã nộp ${fmtDate(d.submittedAt)}` : 'Đang làm' }

  return (
    <div className="x-page">
      <PageHead eyebrow="Vòng 2" title="Nghiệp vụ chuyên ngành" back={{ to: BASE, label: 'Ôn thi' }} lede={`${OFFICIAL_FORMAT.round2.forms} Thi viết ${OFFICIAL_FORMAT.round2.writtenNote} Phỏng vấn ${OFFICIAL_FORMAT.round2.interviewMinutes} phút, chuẩn bị tối đa ${OFFICIAL_FORMAT.round2.interviewPrepMinutes} phút.`} />
      {!profile.round2Available && <div className="notice notice-review"><Icon name="info" /><p>{profile.round2Note}</p></div>}
      <div className="x-chips" role="group" aria-label="Lọc theo vị trí">
        <button aria-pressed={track === 'all'} onClick={() => setTrack('all')}>Tất cả ({WRITING.length})</button>
        {TRACKS.map((t) => <button key={t} aria-pressed={track === t} onClick={() => setTrack(t)}>{TRACK_LABEL[t]}</button>)}
      </div>

      <section className="x-section" aria-labelledby="h-comp">
        <div className="x-section-head"><h2 id="h-comp">Đề tổng hợp 180 phút</h2><span className="small muted">Mô phỏng bài thi viết · {composite.length} đề</span></div>
        <div className="x-tasks">{composite.map((t) => <TaskCard key={t.id} t={t} status={status(t)} />)}</div>
      </section>
      <section className="x-section" aria-labelledby="h-skill">
        <div className="x-section-head"><h2 id="h-skill">Bài kỹ năng ngắn</h2><span className="small muted">15–45 phút · {skills.length} bài</span></div>
        <div className="x-tasks">{skills.map((t) => <TaskCard key={t.id} t={t} status={status(t)} />)}</div>
      </section>

      <section className="x-section x-split" aria-label="Phỏng vấn và tính điểm">
        <div className="x-card">
          <h2>Phỏng vấn mô phỏng</h2>
          <p className="small">{INTERVIEW.length} câu hỏi có tiêu chí. Mỗi lượt: chuẩn bị 15 phút, trả lời 30 phút, tự chấm theo rubric 100 điểm.</p>
          <Link className="btn btn-primary" to={BASE + '/phong-van'}>Mở phòng phỏng vấn</Link>
        </div>
        <Calculator />
      </section>
      <SimLabel>Đề, tình huống, số liệu và bài mẫu do SanSan biên soạn — không phải đề của Hội đồng tuyển dụng. Điểm do bạn tự chấm theo rubric; SanSan chưa có chấm tự động bằng AI.</SimLabel>
    </div>
  )
}

function TaskCard({ t, status }: { t: WritingTask; status: string }) {
  return (
    <Link to={`${BASE}/thi-viet/${t.id}`} className="x-task">
      <div className="x-group-top"><span className="x-tag">{t.kind === 'composite' ? '180 phút' : `${t.minutes} phút`}</span><span className="small muted">{t.id}</span></div>
      <h3>{t.title}</h3>
      <p className="small muted">{t.format} · {(t.tracks ?? []).map((x) => TRACK_LABEL[x]).join(', ')}</p>
      <span className="small x-task-status">{status}</span>
    </Link>
  )
}

function Calculator() {
  const prep = usePrep()
  const r = prep.round2 ?? { writing: null, interview: null, practical: null }
  const parse = (v: string) => (v === '' ? null : Math.max(0, Math.min(100, Number(v))))
  const out = round2Outcome(r)
  return (
    <div className="x-card">
      <h2>Tính điểm vòng 2</h2>
      <p className="small muted">Thi kết hợp: viết × 0,7 + phỏng vấn × 0,3 (thang 100), mỗi phần phải từ 50. Thi thực hành: từ 50.</p>
      <div className="x-calc">
        <label className="field"><span className="field-label">Điểm viết</span><input className="input" inputMode="decimal" type="number" min={0} max={100} value={r.writing ?? ''} onChange={(e) => examActions.setRound2({ writing: parse(e.target.value), practical: null })} /></label>
        <label className="field"><span className="field-label">Điểm phỏng vấn</span><input className="input" inputMode="decimal" type="number" min={0} max={100} value={r.interview ?? ''} onChange={(e) => examActions.setRound2({ interview: parse(e.target.value), practical: null })} /></label>
        <label className="field"><span className="field-label">hoặc điểm thực hành</span><input className="input" inputMode="decimal" type="number" min={0} max={100} value={r.practical ?? ''} onChange={(e) => examActions.setRound2({ practical: parse(e.target.value) })} /></label>
      </div>
      {out ? (
        <p className={`x-verdict ${out.passed ? 'is-pass' : 'is-fail'}`} role="status"><Icon name={out.passed ? 'check' : 'alert'} /> <b className="tnum">{out.total.toFixed(2)}</b> điểm — {out.passed ? 'đạt ngưỡng mô phỏng' : `chưa đạt: ${out.reason}`}</p>
      ) : <p className="small muted">Nhập đủ điểm viết và phỏng vấn (hoặc điểm thực hành).</p>}
      <p className="small muted">Đạt ngưỡng chưa đồng nghĩa trúng tuyển: còn xét thứ tự điểm trong chỉ tiêu và điểm ưu tiên.</p>
    </div>
  )
}

/* ---------------- Phòng viết ---------------- */
const WriteClock = memo(function WriteClock({ deadline }: { deadline: number }) {
  const now = useNow(1000)
  const left = timeLeft(deadline, now) ?? 0
  return <span className={`x-clock${left <= 600 ? ' is-warn' : ''}`} role="timer" aria-label={`Còn ${formatClock(left)}`}><Icon name="clock" /> <span className="tnum">{formatClock(left)}</span></span>
})

export function WritingStudio() {
  const { id } = useParams()
  const task = writingById(id)
  const prep = usePrep()
  const nav = useNavigate()
  const toast = useToast()
  const draft = task ? prep.writing[task.id] : undefined
  const [view, setView] = useState<'brief' | 'answer'>('brief')
  const [text, setText] = useState(draft?.text ?? '')
  const [confirm, setConfirm] = useState(false)
  const [reset, setReset] = useState(false)
  const now = useNow(5000)
  const writing = !!draft && !draft.submittedAt
  const expired = !!draft && !draft.submittedAt && now >= draft.deadlineAt
  useFocusShell(writing)
  useDocumentTitle(task ? `${task.id} · ${task.title}` : 'Thi viết')
  // Lưu nháp: ghi vào store (IndexedDB) sau 400 ms ngừng gõ; khi rời trang store tự flush.
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => { setText(draft?.text ?? '') }, [draft?.startedAt]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => { if (expired && task) { examActions.write(task.id, text); examActions.submitWriting(task.id); toast('Hết giờ — bài viết đã được nộp với nội dung đã lưu.') } }, [expired]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!task) return <Navigate to={BASE + '/vong-2'} replace />

  const onType = (v: string) => { setText(v); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => examActions.write(task.id, v), 400) }
  const exportAs = (ext: 'md' | 'txt') => {
    const body = ext === 'md' ? `# ${task.id} — ${task.title}\n\n${text}\n` : `${task.id} — ${task.title}\n\n${text}\n`
    download(`sansan-${task.id}.${ext}`, body, ext === 'md' ? 'text/markdown' : 'text/plain')
  }

  const brief = (
    <div className="x-brief">
      <p className="x-brief-meta"><span className="x-tag">{task.format}</span> <span className="small muted">{task.minutes} phút</span></p>
      <p>{task.scenario}</p>
      {task.materials?.map((m) => <details key={m.title} className="x-material" open><summary>{m.title}</summary><p className="x-pre">{m.body}</p></details>)}
      {task.sections && (
        <ol className="x-sections">{task.sections.map((s) => <li key={s.title}><b>{s.title}</b> <span className="small muted">({s.points} điểm · gợi ý {s.minutes}′)</span><p className="small">{s.task}</p></li>)}</ol>
      )}
      <h3>Yêu cầu</h3>
      <ul>{task.instructions.map((x) => <li key={x}>{x}</li>)}</ul>
      <details><summary>Mẹo làm bài</summary><ul>{task.tips.map((x) => <li key={x}>{x}</li>)}</ul></details>
    </div>
  )

  if (!draft) {
    return (
      <div className="x-page x-narrow">
        <PageHead eyebrow={`Vòng 2 · ${task.id}`} title={task.title} back={{ to: BASE + '/vong-2', label: 'Vòng 2' }} />
        {brief}
        <div className="x-rules"><p className="small">Bấm “Bắt đầu” để chạy đồng hồ {task.minutes} phút. Bài được lưu tự động trên thiết bị; hết giờ bài tự nộp. {task.minutes === 180 ? 'Thời gian 180 phút không tính thời gian chép đề (theo thông báo).' : ''}</p>
          <button className="btn btn-primary" onClick={() => examActions.startWriting(task.id)}>Bắt đầu làm bài</button></div>
        <SimLabel>Tình huống và số liệu là giả định do SanSan biên soạn.</SimLabel>
      </div>
    )
  }

  if (draft.submittedAt) return <WritingReview task={task} draft={draft} onExport={exportAs} onReset={() => setReset(true)} resetDialog={<ConfirmDialog open={reset} title="Làm lại đề này?" danger confirmLabel="Xóa bài và làm lại" onConfirm={() => { examActions.resetWriting(task.id); setReset(false) }} onCancel={() => setReset(false)}><p>Bài đã nộp và điểm tự chấm của đề này sẽ bị xóa khỏi thiết bị. Hãy xuất bản lưu trước nếu cần.</p></ConfirmDialog>} />

  return (
    <div className="x-room x-writer">
      <header className="x-room-head">
        <div className="x-room-title"><span className="x-room-subject">Thi viết · {task.id}</span><span className="x-room-code">{task.title}</span></div>
        <span className="x-room-count"><b className="tnum">{words(text)}</b> chữ</span>
        <WriteClock deadline={draft.deadlineAt} />
        <button className="btn btn-primary btn-sm" onClick={() => setConfirm(true)}>Nộp bài</button>
      </header>
      <div className="x-writer-tabs" role="tablist" aria-label="Chế độ xem">
        <button role="tab" aria-selected={view === 'brief'} onClick={() => setView('brief')}>Đề bài</button>
        <button role="tab" aria-selected={view === 'answer'} onClick={() => setView('answer')}>Bài làm</button>
      </div>
      <div className={`x-writer-body show-${view}`}>
        <section className="x-writer-brief" aria-label="Đề bài">{brief}</section>
        <section className="x-writer-answer" aria-label="Bài làm">
          <textarea className="x-editor" value={text} onChange={(e) => onType(e.target.value)} placeholder="Viết bài tại đây. Nội dung được lưu tự động trên thiết bị này." aria-label="Bài làm" spellCheck lang="vi" />
          <div className="x-editor-foot small muted"><span>Tự lưu trên thiết bị · {words(text)} chữ · {text.length} ký tự</span><span className="row"><button className="btn btn-ghost btn-sm" onClick={() => exportAs('md')}>Xuất .md</button><button className="btn btn-ghost btn-sm" onClick={() => exportAs('txt')}>.txt</button></span></div>
        </section>
      </div>
      <ConfirmDialog open={confirm} title="Nộp bài viết?" confirmLabel="Nộp bài" onConfirm={() => { examActions.write(task.id, text); examActions.submitWriting(task.id); setConfirm(false); window.scrollTo(0, 0) }} onCancel={() => setConfirm(false)}>
        <p>Bài có {words(text)} chữ. Sau khi nộp, bạn không sửa được bài nhưng có thể xem bài mẫu và tự chấm.</p>
      </ConfirmDialog>
      <button className="btn btn-ghost btn-sm x-leave" onClick={() => { examActions.write(task.id, text); nav(BASE + '/vong-2') }}>Tạm rời (đồng hồ vẫn chạy)</button>
    </div>
  )
}

function WritingReview({ task, draft, onExport, onReset, resetDialog }: { task: WritingTask; draft: WritingDraft; onExport: (e: 'md' | 'txt') => void; onReset: () => void; resetDialog: ReactNode }) {
  const total = task.criteria.reduce((s, _c, i) => s + (draft.selfScores[String(i)] ?? 0), 0)
  const scored = Object.keys(draft.selfScores).length === task.criteria.length
  return (
    <div className="x-page">
      <PageHead eyebrow={`Vòng 2 · ${task.id} · đã nộp`} title={task.title} back={{ to: BASE + '/vong-2', label: 'Vòng 2' }} actions={<><button className="btn btn-sm" onClick={() => onExport('md')}><Icon name="download" /> .md</button><button className="btn btn-sm" onClick={() => onExport('txt')}>.txt</button><button className="btn btn-sm" onClick={() => window.print()}>In / PDF</button></>} />
      <div className="x-split">
        <section className="x-card"><h2>Bài của bạn</h2><p className="small muted">{words(draft.text)} chữ · nộp {new Date(draft.submittedAt!).toLocaleString('vi-VN')}</p><div className="x-pre x-answer">{draft.text || <i className="muted">(bài trống)</i>}</div></section>
        <section className="x-card">
          <h2>Tự chấm theo rubric</h2>
          <ol className="x-rubric">
            {task.criteria.map((c, i) => (
              <li key={c.label}>
                <div className="spread"><b>{c.label}</b><span className="small muted">tối đa {c.points}</span></div>
                <p className="small muted">{c.guidance}</p>
                <input className="input x-score-input" type="number" inputMode="numeric" min={0} max={c.points} value={draft.selfScores[String(i)] ?? ''} onChange={(e) => examActions.selfScore(task.id, i, Number(e.target.value))} aria-label={`Điểm ${c.label}`} />
              </li>
            ))}
          </ol>
          <p className="x-verdict"><b className="tnum">{total}/100</b> {scored ? (total >= 50 ? '— đạt ngưỡng 50 (tự chấm)' : '— dưới 50 (tự chấm)') : '— chưa chấm đủ tiêu chí'}</p>
          {scored && task.kind === 'composite' && <button className="btn btn-sm" onClick={() => examActions.setRound2({ writing: total, practical: null })}>Dùng làm điểm viết trong máy tính vòng 2</button>}
        </section>
      </div>
      <AiGradePanel task={task} draft={draft} />
      <section className="x-section">
        {draft.revealed ? <div className="x-card"><h2>Bài mẫu / dàn ý tham khảo</h2><div className="x-pre">{task.sample}</div></div>
          : <button className="btn" onClick={() => examActions.revealWriting(task.id)}>Xem bài mẫu tham khảo</button>}
      </section>
      <button className="btn btn-ghost btn-sm" onClick={onReset}>Làm lại đề này</button>
      {resetDialog}
    </div>
  )
}

/* ---------------- Phòng phỏng vấn ---------------- */
/** Chấm thử bằng AI (tùy chọn, cần mạng + máy chủ đã bật). Chỉ gửi khi người học bấm đồng ý; kết quả không lưu. */
function AiGradePanel({ task, draft }: { task: WritingTask; draft: WritingDraft }) {
  const [status, setStatus] = useState<'checking' | 'on' | 'off' | 'unreachable'>('checking')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [grade, setGrade] = useState<AiGrade | null>(null)
  const abort = useRef<AbortController | null>(null)
  const toast = useToast()
  useEffect(() => { let live = true; void gradeStatus().then((s) => { if (live) setStatus(s) }); return () => { live = false; abort.current?.abort() } }, [])
  if (status !== 'on') return null
  const run = async () => {
    setConsent(false); setBusy(true); setError(null)
    abort.current = new AbortController()
    const r = await requestGrade(task, draft.text, abort.current.signal)
    setBusy(false)
    if (r.ok) setGrade(r.grade); else setError(r.error)
  }
  const apply = () => { grade?.criteria.forEach((c, i) => examActions.selfScore(task.id, i, c.score)); toast('Đã điền điểm AI vào ô tự chấm — bạn vẫn có thể sửa.') }
  return (
    <section className="x-section x-card">
      <h2>Chấm thử bằng AI <span className="small muted">(tham khảo)</span></h2>
      {!getGradeToken() ? <p className="small muted">Cần nhập mã truy cập chấm AI trong <Link to="/cai-dat">Cài đặt</Link>.</p> : (
        <>
          {!grade && <p className="small muted">AI chấm theo đúng rubric của đề. Điểm chỉ để tham khảo, không thay Hội đồng chấm thi và có thể sai — luôn đối chiếu với hướng dẫn chấm và bài mẫu.</p>}
          <div className="row">
            <button className="btn" disabled={busy || draft.text.trim().length < 40} onClick={() => setConsent(true)}>{busy ? 'Đang chấm… (có thể mất 1–2 phút)' : grade ? 'Chấm lại' : 'Chấm thử bằng AI'}</button>
            {busy && <button className="btn btn-ghost btn-sm" onClick={() => abort.current?.abort()}>Hủy</button>}
          </div>
          {error && <p className="small" role="alert">{error}</p>}
          {grade && (
            <div className="stack" aria-live="polite">
              <p className="x-verdict"><b className="tnum">{grade.total}/{grade.max}</b> — điểm AI gợi ý</p>
              <ol className="x-rubric">{grade.criteria.map((c) => <li key={c.label}><div className="spread"><b>{c.label}</b><span className="tnum">{c.score}/{c.points}</span></div><p className="small">{c.comment}</p></li>)}</ol>
              {grade.overall && <p>{grade.overall}</p>}
              {grade.strengths.length > 0 && <><b className="small">Điểm mạnh</b><ul className="small">{grade.strengths.map((x) => <li key={x}>{x}</li>)}</ul></>}
              {grade.improvements.length > 0 && <><b className="small">Cần cải thiện</b><ul className="small">{grade.improvements.map((x) => <li key={x}>{x}</li>)}</ul></>}
              <div className="row"><button className="btn btn-sm" onClick={apply}>Điền vào ô tự chấm</button><span className="small muted">Kết quả AI không được lưu; tải lại trang sẽ mất.</span></div>
            </div>
          )}
        </>
      )}
      <ConfirmDialog open={consent} title="Gửi bài để AI chấm?" confirmLabel="Đồng ý gửi" onConfirm={() => void run()} onCancel={() => setConsent(false)}>
        <p>Đề bài, rubric và <b>toàn bộ nội dung bài làm</b> sẽ được gửi qua máy chủ SanSan tới dịch vụ AI của Anthropic để chấm. SanSan không lưu bài trên máy chủ. Đừng gửi nếu bài có thông tin cá nhân hoặc nội dung bạn không muốn chia sẻ.</p>
      </ConfirmDialog>
    </section>
  )
}

export function InterviewHome() {
  useDocumentTitle('Phỏng vấn mô phỏng')
  const prep = usePrep()
  const nav = useNavigate()
  const { profile } = useProfile()
  const pool = INTERVIEW.filter((q) => profile.track === 'none' || q.tracks.includes(profile.track))
  const start = () => {
    // 3 câu: 1 động lực/phát triển, 1 tình huống/đạo đức, 1 hiểu nghề — theo vị trí đã chọn.
    const pick = (cats: InterviewQuestion['category'][]) => shuffled(pool.filter((q) => cats.includes(q.category)))[0]
    const qs = [pick(['motivation', 'growth']), pick(['situation', 'ethics', 'teamwork']), pick(['profession'])].filter((q): q is InterviewQuestion => !!q)
    const id = examActions.startInterview(qs.map((q) => q.id))
    if (id) nav(`${BASE}/phong-van/${id}`)
  }
  return (
    <div className="x-page">
      <PageHead eyebrow="Vòng 2 · Phỏng vấn" title="Phỏng vấn mô phỏng" back={{ to: BASE + '/vong-2', label: 'Vòng 2' }} lede={`Theo thông báo: phỏng vấn ${OFFICIAL_FORMAT.round2.interviewMinutes} phút, chuẩn bị tối đa ${OFFICIAL_FORMAT.round2.interviewPrepMinutes} phút. Nội dung: ${OFFICIAL_FORMAT.round2.interviewContent}`} />
      <div className="x-continue-card"><div><h2>Lượt phỏng vấn mới</h2><p className="small muted">3 câu ngẫu nhiên cho vị trí {profile.position}. Trả lời bằng văn bản hoặc nói thành tiếng rồi ghi ý chính. SanSan không ghi âm.</p></div><button className="btn btn-primary" onClick={start}>Bắt đầu chuẩn bị</button></div>
      {(prep.interviews ?? []).length > 0 && (
        <section className="x-section"><div className="x-section-head"><h2>Lượt đã làm</h2></div>
          <ul className="x-list">{(prep.interviews ?? []).map((s) => {
            const total = INTERVIEW_RUBRIC.reduce((acc, _c, i) => acc + (s.selfScores[String(i)] ?? 0), 0)
            return <li key={s.id}><Link to={`${BASE}/phong-van/${s.id}`}><span><b>{fmtDate(s.prepStartedAt)}</b><span className="small muted"> · {s.questionIds.length} câu · {s.submittedAt ? 'đã nộp' : 'đang làm'}</span></span><span className="x-score tnum">{s.submittedAt ? `${total}/100` : '—'}</span></Link></li>
          })}</ul></section>
      )}
      <section className="x-section"><div className="x-section-head"><h2>Ngân hàng câu hỏi ({pool.length})</h2></div>
        <div className="x-qa">{pool.map((q) => <details key={q.id} className="x-card"><summary><b>{q.prompt}</b></summary><p className="small">{q.hint}</p><p className="small"><b>Hội đồng thường chú ý:</b> {q.lookFor.join('; ')}.</p><p className="small muted"><b>Câu hỏi nối tiếp:</b> {q.followUps.join(' ')}</p></details>)}</div>
      </section>
    </div>
  )
}

export function InterviewSessionPage() {
  const { id } = useParams()
  const prep = usePrep()
  const s = (prep.interviews ?? []).find((x) => x.id === id)
  const now = useNow(1000)
  const inProgress = !!s && !s.submittedAt
  useFocusShell(inProgress)
  useDocumentTitle('Phỏng vấn mô phỏng')
  useEffect(() => { if (s && !s.submittedAt && s.deadlineAt && now >= s.deadlineAt) examActions.submitInterview(s.id) }, [now, s])
  if (!s) return <div className="x-page"><Empty title="Không tìm thấy lượt phỏng vấn"><Link to={BASE + '/phong-van'}>Về phòng phỏng vấn</Link></Empty></div>
  const qs = s.questionIds.map((q) => INTERVIEW.find((x) => x.id === q)).filter((q): q is InterviewQuestion => !!q)
  const prepLeft = Math.max(0, Math.ceil((s.prepStartedAt + 15 * 60_000 - now) / 1000))
  const answerLeft = s.deadlineAt ? timeLeft(s.deadlineAt, now) ?? 0 : null
  const total = INTERVIEW_RUBRIC.reduce((acc, _c, i) => acc + (s.selfScores[String(i)] ?? 0), 0)

  return (
    <div className={inProgress ? 'x-room x-writer' : 'x-page'}>
      {inProgress ? (
        <header className="x-room-head">
          <div className="x-room-title"><span className="x-room-subject">Phỏng vấn</span><span className="x-room-code">{s.startedAt ? 'Đang trả lời' : 'Thời gian chuẩn bị'}</span></div>
          <span className={`x-clock${(answerLeft ?? prepLeft) <= 120 ? ' is-warn' : ''}`} role="timer"><Icon name="clock" /> <span className="tnum">{formatClock(answerLeft ?? prepLeft)}</span></span>
          {s.startedAt ? <button className="btn btn-primary btn-sm" onClick={() => examActions.submitInterview(s.id)}>Kết thúc</button>
            : <button className="btn btn-primary btn-sm" onClick={() => examActions.beginInterviewAnswers(s.id)}>{prepLeft > 0 ? 'Bắt đầu trả lời' : 'Hết giờ chuẩn bị — trả lời'}</button>}
        </header>
      ) : <PageHead eyebrow="Phỏng vấn · đã kết thúc" title="Tự chấm lượt phỏng vấn" back={{ to: BASE + '/phong-van', label: 'Phỏng vấn' }} />}
      <div className={inProgress ? 'x-interview' : 'stack'}>
        {qs.map((q, i) => (
          <section key={q.id} className="x-card">
            <div className="x-q-meta"><span className="x-qno">Câu {i + 1}</span></div>
            <p className="x-prompt">{q.prompt}</p>
            {!inProgress && <><p className="small"><b>Gợi ý:</b> {q.hint}</p><p className="small"><b>Hội đồng thường chú ý:</b> {q.lookFor.join('; ')}.</p></>}
            <textarea className="textarea" rows={inProgress ? 6 : 4} readOnly={!inProgress} value={s.answers[q.id] ?? ''} onChange={(e) => examActions.answerInterview(s.id, q.id, e.target.value)} placeholder={s.startedAt ? 'Ý chính câu trả lời của bạn…' : 'Ghi dàn ý trong thời gian chuẩn bị…'} aria-label={`Trả lời câu ${i + 1}`} />
          </section>
        ))}
        {!inProgress && (
          <section className="x-card"><h2>Rubric 100 điểm (SanSan đề xuất)</h2>
            <ol className="x-rubric">{INTERVIEW_RUBRIC.map((c, i) => (
              <li key={c.label}><div className="spread"><b>{c.label}</b><span className="small muted">tối đa {c.points}</span></div><p className="small muted">{c.guidance}</p>
                <input className="input x-score-input" type="number" min={0} max={c.points} value={s.selfScores[String(i)] ?? ''} onChange={(e) => examActions.scoreInterview(s.id, i, Number(e.target.value), c.points)} aria-label={`Điểm ${c.label}`} /></li>
            ))}</ol>
            <p className="x-verdict"><b className="tnum">{total}/100</b></p>
            <button className="btn btn-sm" onClick={() => examActions.setRound2({ interview: total, practical: null })}>Dùng làm điểm phỏng vấn trong máy tính vòng 2</button>
          </section>
        )}
      </div>
    </div>
  )
}
