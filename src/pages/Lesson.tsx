import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { LESSONS, lessonById, lessonMinutes } from '../content'
import { moduleById } from '../content/modules'
import { roleById } from '../content/roles'
import { rubricById } from '../content/catalog'
import { sourceById, SOURCE_KIND_LABEL } from '../content/sources'
import type { Lesson, SourceReference } from '../content/types'
import { actions } from '../lib/actions'
import { useData } from '../lib/store'
import { gradeQuiz, lessonState, reviewDueAt, REVIEW_RULE_TEXT } from '../lib/progress'
import { formatDate, formatDateTime } from '../lib/text'
import { Icon } from '../components/icons'
import { ExternalLink, LessonStatusBadge, Notice, SimBadge, useDocumentTitle, useToast } from '../components/ui'
import { NotFound } from './NotFound'

function Body({ lines }: { lines: string[] }) {
  // Gom các dòng "- " liên tiếp thành danh sách
  const out: React.ReactNode[] = []
  let list: string[] = []
  const flush = () => {
    if (list.length) out.push(<ul key={`u${out.length}`}>{list.map((x) => <li key={x}>{x}</li>)}</ul>)
    list = []
  }
  lines.forEach((l) => {
    if (l.startsWith('- ')) list.push(l.slice(2))
    else {
      flush()
      out.push(<p key={`p${out.length}`}>{l}</p>)
    }
  })
  flush()
  return <>{out}</>
}

function RefLine({ r }: { r: SourceReference }) {
  const s = sourceById.get(r.sourceId)!
  return (
    <li className="ref-item">
      <span className="ref-id">{s.id}</span>
      <span>
        <b>{s.organization}</b> — {s.title} <span className="small muted">({SOURCE_KIND_LABEL[s.kind]}, {s.geographicContext})</span>
        <br />
        <span className="small">Ý cần đối chiếu: {r.supports}</span>
        <br />
        <span className={`badge ${r.verified ? 'badge-learn' : 'badge-review'}`} style={{ margin: '6px 8px 0 0' }}>{r.verified ? 'Đã đối chiếu' : 'Chưa đối chiếu'}</span>
        <ExternalLink href={s.url}>Mở nguồn gốc</ExternalLink>
      </span>
    </li>
  )
}

function Quiz({ lesson }: { lesson: Lesson }) {
  const prog = useData((d) => d.progress[lesson.id])
  const [answers, setAnswers] = useState<number[]>(() => lesson.quiz.map(() => -1))
  const [submitted, setSubmitted] = useState(false)
  const result = useMemo(() => gradeQuiz(lesson.quiz, answers), [lesson, answers])
  useEffect(() => { setAnswers(lesson.quiz.map(() => -1)); setSubmitted(false) }, [lesson])

  return (
    <div className="stack">
      {prog?.quiz && !submitted && <p className="small muted">Lần gần nhất: {prog.quiz.lastScore}/{prog.quiz.total} ({formatDateTime(prog.quiz.lastAt)}), {prog.quiz.attempts} lần làm. Bạn có thể làm lại.</p>}
      {lesson.quiz.map((q, qi) => (
        <div key={q.id} className="quiz-q">
          <fieldset>
            <legend>{qi + 1}. {q.prompt}</legend>
            {q.options.map((o, oi) => {
              const cls = submitted ? (oi === q.answer ? 'correct' : answers[qi] === oi ? 'wrong' : '') : ''
              return (
                <label key={oi} className={`opt ${cls}`}>
                  <input type="radio" name={`${lesson.id}-${q.id}`} disabled={submitted} checked={answers[qi] === oi} onChange={() => setAnswers((a) => a.map((x, i) => (i === qi ? oi : x)))} />
                  <span>{o}{submitted && oi === q.answer && <span className="sr-only"> (đáp án đúng)</span>}{submitted && answers[qi] === oi && oi !== q.answer && <span className="sr-only"> (bạn chọn, chưa đúng)</span>}</span>
                </label>
              )
            })}
          </fieldset>
          {submitted && (
            <div className="explain" role="note">
              <b className={result.results[qi].correct ? 'state-on' : 'state-over'}>{result.results[qi].correct ? 'Đúng.' : answers[qi] < 0 ? 'Bỏ trống.' : 'Chưa đúng.'}</b> {q.explanation}
            </div>
          )}
        </div>
      ))}
      {!submitted ? (
        <div className="row">
          <button
            className="btn btn-primary"
            onClick={() => {
              setSubmitted(true)
              actions.saveQuiz(lesson.id, result.score, result.total, answers)
            }}
            disabled={result.unanswered === lesson.quiz.length}
          >
            Chấm bài
          </button>
          {result.unanswered > 0 && result.unanswered < lesson.quiz.length && <span className="small muted">Còn {result.unanswered} câu bỏ trống (sẽ tính là sai).</span>}
        </div>
      ) : (
        <div role="status" className="row">
          <Notice kind={result.score / result.total >= 0.7 ? 'ok' : 'review'}>
            <p>Bạn đúng <b>{result.score}/{result.total}</b>. {result.score / result.total >= 0.7 ? 'Bài sẽ được gợi ý ôn sau 3 ngày.' : 'Bài sẽ được gợi ý ôn sau 1 ngày — đọc lại phần giải thích ở trên.'} Kết quả quiz không phải đánh giá năng lực nghề.</p>
          </Notice>
          <button className="btn" onClick={() => { setAnswers(lesson.quiz.map(() => -1)); setSubmitted(false) }}>Làm lại</button>
        </div>
      )}
    </div>
  )
}

function Exercise({ lesson }: { lesson: Lesson }) {
  const sub = useData((d) => d.submissions.find((s) => s.lessonId === lesson.id))
  const prog = useData((d) => d.progress[lesson.id])
  const [text, setText] = useState(sub?.text ?? '')
  useEffect(() => { setText(sub?.text ?? '') }, [lesson.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const rubric = rubricById.get(lesson.exercise.rubricId)!
  const toast = useToast()

  return (
    <div className="stack">
      <p>{lesson.exercise.prompt}</p>
      <ol>{lesson.exercise.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      {lesson.exercise.toolPath && (
        <Notice kind="info"><p>Bài này làm tốt nhất trong công cụ chuyên dụng: <Link to={lesson.exercise.toolPath}>mở công cụ</Link>. Dữ liệu dùng chung với hồ sơ capstone. Bạn vẫn có thể ghi tóm tắt bài làm ở đây để tự đánh giá.</p></Notice>
      )}
      <div className="field">
        <label htmlFor={`ex-${lesson.id}`}>Bài làm của bạn</label>
        <textarea id={`ex-${lesson.id}`} className="textarea" rows={8} value={text} onChange={(e) => { setText(e.target.value); actions.saveSubmission(lesson.id, e.target.value) }} placeholder="Viết bài làm ở đây. Tự động lưu." />
        <span className="hint">{sub ? `Đã lưu nháp ${formatDateTime(sub.updatedAt)}` : 'Chưa có nháp.'}{prog?.submittedAt ? ` · Đã nộp ${formatDateTime(prog.submittedAt)}` : ''}</span>
      </div>
      <div className="row">
        <button className="btn btn-primary" disabled={text.trim().length < 20} onClick={() => { actions.submit(lesson.id); toast('Đã nộp bài. Hãy tự đánh giá theo rubric.') }}>{prog?.submittedAt ? 'Nộp lại' : 'Nộp bài'}</button>
        {text.trim().length < 20 && <span className="small muted">Viết ít nhất vài câu để nộp.</span>}
      </div>

      {prog?.submittedAt && sub && (
        <div className="card">
          <h3>Tự đánh giá: {rubric.title}</h3>
          <p className="small muted">Chọn mức bạn nghĩ bài mình đạt. Không có chấm tự động bằng từ khóa — đây là công cụ tự phản tỉnh.</p>
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Tiêu chí</th><th>1 · Cần cải thiện</th><th>2 · Đạt</th><th>3 · Tốt</th></tr></thead>
              <tbody>
                {rubric.criteria.map((c) => (
                  <tr key={c.id}>
                    <th scope="row" style={{ textTransform: 'none', fontSize: '0.9rem', letterSpacing: 0 }}>{c.name}</th>
                    {c.levels.map((lv, i) => (
                      <td key={i}>
                        <label className="check" style={{ padding: 0, minHeight: 0 }}>
                          <input type="radio" name={`rb-${lesson.id}-${c.id}`} checked={sub.selfAssessment[c.id] === i + 1} onChange={() => actions.setSelfAssessment(lesson.id, c.id, i + 1)} />
                          <span className="small">{lv}</span>
                        </label>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: 16 }}>
            {sub.revealedSample ? (
              <div className="sim-block"><div className="row" style={{ marginBottom: 8 }}><b>Bài mẫu tham khảo</b><SimBadge /></div><p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{lesson.exercise.sampleAnswer}</p><p className="small muted" style={{ marginTop: 10, marginBottom: 0 }}>Bài mẫu là một cách làm hợp lý, không phải đáp án duy nhất.</p></div>
            ) : (
              <button className="btn" onClick={() => actions.revealSample(lesson.id)}>Xem bài mẫu</button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function NotesPanel({ lesson, onClose }: { lesson: Lesson; onClose: () => void }) {
  const notes = useData((d) => d.notes)
  const mine = notes.filter((n) => n.lessonId === lesson.id)
  return (
    <aside className="card notes-panel" aria-label="Ghi chú bài học">
      <div className="spread"><h2 style={{ fontSize: '1.05rem', margin: 0 }}>Ghi chú</h2><button className="icon-btn" onClick={onClose} aria-label="Đóng ghi chú"><Icon name="x" /></button></div>
      <p className="small muted">Tự động lưu. Xem tất cả trong Sổ tay.</p>
      <div className="stack" style={{ gap: 12 }}>
        {mine.map((n) => (
          <div key={n.id} className="field">
            <label htmlFor={`note-${n.id}`} className="sr-only">Ghi chú</label>
            <textarea id={`note-${n.id}`} className="textarea" rows={4} value={n.body} onChange={(e) => actions.updateNote(n.id, { body: e.target.value })} />
            <div className="spread"><span className="hint">{formatDateTime(n.updatedAt)}</span><button className="btn btn-sm btn-ghost" onClick={() => { if (confirm('Xóa ghi chú này?')) actions.deleteNote(n.id) }}>Xóa</button></div>
          </div>
        ))}
        <button className="btn btn-sm" onClick={() => { const id = actions.addNote(lesson.id, lesson.title, ''); requestAnimationFrame(() => document.getElementById(`note-${id}`)?.focus()) }}><Icon name="plus" /> Ghi chú mới</button>
      </div>
    </aside>
  )
}

export function LessonPage() {
  const { lessonId = '' } = useParams()
  const lesson = lessonById.get(lessonId)
  useDocumentTitle(lesson?.title ?? 'Không tìm thấy')
  const prog = useData((d) => d.progress[lessonId])
  const bookmarked = useData((d) => d.bookmarks.some((b) => b.kind === 'lesson' && b.refId === lessonId))
  const allProgress = useData((d) => d.progress)
  const [notesOpen, setNotesOpen] = useState(false)
  const [focus, setFocus] = useState(false)
  const toast = useToast()

  useEffect(() => {
    document.body.classList.toggle('focus-mode', focus)
    return () => document.body.classList.remove('focus-mode')
  }, [focus])
  useEffect(() => { setFocus(false) }, [lessonId])

  if (!lesson) return <NotFound />
  const m = moduleById.get(lesson.moduleId)!
  const idx = LESSONS.indexOf(lesson)
  const prev = LESSONS[idx - 1]
  const next = LESSONS[idx + 1]
  const st = lessonState(prog)
  const due = reviewDueAt(prog)
  const missingPrereq = lesson.prerequisites.filter((p) => !allProgress[p]?.readAt)

  const toc = [
    ['muc-tieu', 'Mục tiêu'], ...lesson.sections.map((s) => [s.id, s.heading]), ['thuat-ngu', 'Thuật ngữ'], ['vi-du', 'Ví dụ phân tích'],
    ['loi', 'Lỗi thường gặp'], ['quiz', 'Kiểm tra'], ['bai-tap', 'Bài tập ứng dụng'], ['on-tap', 'Câu hỏi ôn'], ['nguon', 'Nguồn đọc'],
  ]

  return (
    <div className={`lesson-layout ${notesOpen ? 'with-notes' : ''}`}>
      <article className="prose-wrap" style={{ minWidth: 0 }}>
        <nav className="small" aria-label="Breadcrumb"><Link to="/lo-trinh">Lộ trình</Link> / <Link to={`/lo-trinh/${m.id}`}>{m.code} {m.title}</Link></nav>
        <header className="page-head" style={{ marginTop: 10 }}>
          <div className="eyebrow">{lesson.id} · {lesson.level === 'nen-tang' ? 'Nền tảng' : 'Trung cấp'} · <Icon name="clock" size={14} /> ~{lesson.estimate.readMin} phút đọc + {lesson.estimate.practiceMin} phút thực hành <LessonStatusBadge s={lesson.status} /></div>
          <h1>{lesson.title}</h1>
          <p className="lede">{lesson.summary}</p>
          <div className="row no-print">
            <button className="btn btn-sm" aria-pressed={bookmarked} onClick={() => { actions.toggleBookmark('lesson', lesson.id); toast(bookmarked ? 'Đã bỏ lưu bài.' : 'Đã lưu bài vào Sổ tay.') }}><Icon name={bookmarked ? 'bookmarkFill' : 'bookmark'} /> {bookmarked ? 'Đã lưu' : 'Lưu bài'}</button>
            <button className="btn btn-sm" aria-pressed={notesOpen} onClick={() => setNotesOpen((o) => !o)}><Icon name="note" /> Ghi chú</button>
            <button className="btn btn-sm" aria-pressed={focus} onClick={() => setFocus((f) => !f)}><Icon name="focus" /> {focus ? 'Thoát tập trung' : 'Chế độ tập trung'}</button>
          </div>
        </header>

        {lesson.status !== 'ready' && (
          <Notice kind="review"><p>Bài do SanSan biên soạn từ kiến thức nghề phổ biến; <b>chưa được đối chiếu với nguồn gốc</b> vì nguồn chưa truy cập được ở đợt xây dựng này. Các ví dụ là tình huống giả định. Hãy đọc nguồn gốc ở cuối bài khi có thể.</p></Notice>
        )}
        {missingPrereq.length > 0 && (
          <p className="small muted" style={{ marginTop: 12 }}>Gợi ý đọc trước: {missingPrereq.map((p) => <Link key={p} className="chip" to={`/bai/${p}`}>{lessonById.get(p)!.title}</Link>)} — không bắt buộc.</p>
        )}

        <section id="muc-tieu" className="section">
          <h2>Sau bài này, bạn có thể</h2>
          <ul>{lesson.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
          <dl className="ctx-grid" style={{ marginTop: 16 }}>
            {([['Dùng khi nào', lesson.context.when], ['Ai làm', lesson.context.who], ['Phối hợp với', lesson.context.collaborators], ['Đầu vào', lesson.context.inputs], ['Đầu ra', lesson.context.outputs], ['Ai duyệt', lesson.context.approver]] as const).map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          {lesson.relatedRoles.length > 0 && <p className="small" style={{ marginTop: 12 }}>Vai trò liên quan: {lesson.relatedRoles.map((r) => <Link key={r} className="chip" to={`/toa-soan/vai-tro/${r}`}>{roleById.get(r)!.name}</Link>)}</p>}
        </section>

        <div className="prose">
          {lesson.sections.map((s) => (
            <section key={s.id} id={s.id} className="section">
              <h2>{s.heading}</h2>
              <Body lines={s.body} />
              {s.refs && s.refs.length > 0 && (
                <p className="small muted">Nguồn cần đối chiếu cho đoạn này: {s.refs.map((r) => <Link key={r.sourceId} to={`/so-tay/nguon#${r.sourceId}`} className="chip">{r.sourceId} · {r.verified ? 'đã đối chiếu' : 'chưa đối chiếu'}</Link>)}</p>
              )}
            </section>
          ))}
        </div>

        <section id="thuat-ngu" className="section">
          <h2>Thuật ngữ</h2>
          <div className="term-list">
            {lesson.terms.map((t) => <div key={t.id} className="term" id={t.id}><b>{t.term}{t.en && <span className="muted" style={{ fontWeight: 400 }}> · {t.en}</span>}</b><span>{t.definition}</span></div>)}
          </div>
        </section>

        <section id="vi-du" className="section">
          <div className="sim-block">
            <div className="row" style={{ marginBottom: 6 }}><h2 style={{ margin: 0 }}>{lesson.example.title}</h2><SimBadge /></div>
            <p className="muted">{lesson.example.scenario}</p>
            <ul>{lesson.example.analysis.map((a) => <li key={a}>{a}</li>)}</ul>
          </div>
        </section>

        <section id="loi" className="section prose">
          <h2>Lỗi thường gặp</h2>
          <ul>{lesson.mistakes.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>

        <div className="section row no-print">
          {st.read ? (
            <span className="badge badge-learn">Đã đánh dấu đọc {prog?.readAt && formatDate(prog.readAt)}</span>
          ) : (
            <button className="btn btn-primary" onClick={() => { actions.markRead(lesson.id); toast('Đã đánh dấu đọc xong.') }}><Icon name="check" /> Đánh dấu đã đọc</button>
          )}
          {st.read && <button className="btn btn-sm btn-ghost" onClick={() => actions.unmarkRead(lesson.id)}>Bỏ đánh dấu</button>}
        </div>

        <section id="quiz" className="section">
          <h2>Kiểm tra nhanh ({lesson.quiz.length} câu)</h2>
          <Quiz lesson={lesson} />
        </section>

        <section id="bai-tap" className="section">
          <h2>Bài tập ứng dụng</h2>
          <Exercise lesson={lesson} />
        </section>

        <section id="on-tap" className="section">
          <h2>Câu hỏi ôn</h2>
          <ol>{lesson.reviewQuestions.map((q) => <li key={q}>{q}</li>)}</ol>
          {prog?.quiz ? (
            <div className="row">
              <button className="btn" onClick={() => { actions.markReviewed(lesson.id); toast('Đã ghi nhận lần ôn.') }}>Tôi đã ôn lại các câu trên</button>
              <span className="small muted">{due ? `Lần ôn gợi ý tiếp theo: ${formatDate(due.toISOString())}` : 'Bài đã ra khỏi hàng ôn.'} · Đã ôn {prog.reviewCount} lần.</span>
            </div>
          ) : (
            <p className="small muted">Làm quiz để bài được đưa vào lịch ôn.</p>
          )}
          <details className="small muted"><summary>Quy tắc gợi ý ôn</summary><p>{REVIEW_RULE_TEXT}</p></details>
        </section>

        <section id="nguon" className="section">
          <h2>Nguồn đọc</h2>
          <p className="small muted">Nguồn được gắn với ý cụ thể. App chỉ dẫn link, không sao chép nội dung. “Chưa đối chiếu” nghĩa là SanSan chưa đọc được nguồn để xác nhận nó hỗ trợ ý đó.</p>
          <ul className="ref-list">{lesson.references.map((r) => <RefLine key={r.sourceId + r.supports} r={r} />)}</ul>
          <p className="small muted" style={{ marginTop: 10 }}>Phiên bản bài {lesson.version} · cập nhật {formatDate(lesson.updatedAt)}</p>
        </section>

        <nav className="section spread no-print" aria-label="Bài trước và sau">
          {prev ? <Link className="btn" to={`/bai/${prev.id}`}><Icon name="arrowLeft" /> {prev.title}</Link> : <span />}
          {next && <Link className="btn" to={`/bai/${next.id}`}>{next.title} <Icon name="arrowRight" /></Link>}
        </nav>
      </article>

      {notesOpen ? (
        <NotesPanel lesson={lesson} onClose={() => setNotesOpen(false)} />
      ) : (
        <nav className="toc" aria-label="Mục lục bài">
          <p className="small muted" style={{ fontWeight: 600 }}>Trong bài · ~{lessonMinutes(lesson)} phút</p>
          <ol>{toc.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ol>
        </nav>
      )}
    </div>
  )
}
