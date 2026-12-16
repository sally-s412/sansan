import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { Empty, useDocumentTitle } from '../../components/ui'
import { BY_ID } from '../../content/exam'
import { formsOf } from '../../content/exam/forms'
import { examActions } from '../../lib/examActions'
import { optionOrder, sessionKind, type QuizAttempt } from '../../lib/examState'
import { ROUND1_PASS, round1Outcome, scoreAnswers } from '../../lib/examScoring'
import type { Question } from '../../content/exam/types'
import { BASE, BookmarkButton, fmtDate, fmtDateTime, fmtMinutes, Meter, PageHead, pct, SimLabel, SourceLink, Stat, SUBJECT_LABEL, topicName, usePrep, useProfile } from './shared'
import { pickStudy } from './Subject'

const LETTERS = ['A', 'B', 'C', 'D']

export function ResultPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const prep = usePrep()
  const { choice } = useProfile()
  const a = prep.attempts.find((x) => x.id === id)
  useDocumentTitle(a ? `Kết quả · ${a.title}` : 'Kết quả')
  const [filter, setFilter] = useState<'wrong' | 'all' | 'blank'>('wrong')
  const score = useMemo(() => (a ? scoreAnswers(a.questionIds, a.answers) : null), [a])
  if (!a || !score) return <div className="x-page"><Empty title="Không tìm thấy kết quả">Bài làm có thể đã bị xóa khỏi lịch sử (giữ 100 lần gần nhất). <Link to={BASE}>Về Ôn thi</Link></Empty></div>

  const mock = sessionKind(a) === 'mock' || sessionKind(a) === 'random'
  const full = a.questionIds.length === 60
  const recent = prep.attempts.filter((x) => x.subject === a.subject && sessionKind(x) === sessionKind(a)).slice(0, 6).reverse()
  const wrongQs = a.questionIds.map((x) => BY_ID.get(x)).filter((q): q is Question => !!q && a.answers[q.id] !== q.answer)
  const englishExempt = choice?.englishExempt === true
  const r1Law = a.round1Id ? prep.attempts.find((x) => x.round1Id === a.round1Id && x.subject === 'law') : undefined
  const r1Eng = a.round1Id ? prep.attempts.find((x) => x.round1Id === a.round1Id && x.subject === 'english') : undefined
  const r1 = a.round1Id ? round1Outcome(r1Law, r1Eng, englishExempt) : null
  const nextEnglish = formsOf('english').find((f) => !prep.attempts.some((x) => x.formId === f.id)) ?? formsOf('english')[0]

  const retryWrong = () => {
    if (prep.active) { if (prep.active.mode === 'exam') return nav(BASE + '/phong-thi'); if (!window.confirm('Bỏ phiên luyện tập đang dở?')) return; examActions.abandon(prep.active.id) }
    const qs = pickStudy(wrongQs, wrongQs.length)
    if (examActions.start(a.subject, `Luyện lại câu sai · ${a.title}`, 'review', qs, qs.length, { keepOrder: true })) nav(BASE + '/luyen')
  }
  const items = a.questionIds.map((qid, i) => ({ q: BY_ID.get(qid), i })).filter(({ q }) => {
    if (!q) return false
    const ans = a.answers[q.id]
    return filter === 'all' ? true : filter === 'blank' ? ans === undefined : ans !== q.answer
  })

  return (
    <div className="x-page">
      <PageHead eyebrow={`${SUBJECT_LABEL[a.subject]} · ${mock ? 'Thi thử' : 'Luyện tập'}`} title={a.title} back={{ to: BASE, label: 'Ôn thi' }} lede={`Nộp lúc ${fmtDateTime(a.completedAt)}${a.submittedBy === 'timeout' || params.get('het-gio') ? ' — tự động nộp khi hết giờ' : ''}.`} />

      <section className={`x-result${mock && full ? (score.passed ? ' is-pass' : ' is-fail') : ''}`}>
        <div className="x-result-score">
          <span className="x-big tnum">{score.correct}<small>/{score.total}</small></span>
          <span className="small muted">câu đúng · {pct(score.correct, score.total)}%</span>
        </div>
        {mock && full && (
          <p className="x-verdict"><Icon name={score.passed ? 'check' : 'alert'} /> <b>{score.passed ? 'Đạt ngưỡng mô phỏng' : 'Chưa đạt ngưỡng mô phỏng'}</b> <span className="small">(cần ≥ {ROUND1_PASS}/60 ở phần này)</span></p>
        )}
        <div className="x-stats">
          <Stat label="Đúng" value={score.correct} />
          <Stat label="Sai" value={score.wrong} />
          <Stat label="Bỏ trống" value={score.unanswered} />
          {a.startedAt && <Stat label="Thời gian" value={fmtMinutes(a.completedAt - a.startedAt)} />}
        </div>
        {mock && <SimLabel>Kết quả mô phỏng do SanSan chấm theo đáp án của đề SanSan biên soạn; không phải kết quả thi và không dự đoán trúng tuyển.</SimLabel>}
      </section>

      {r1 && (
        <section className="x-section x-round1-out" aria-labelledby="h-r1">
          <h2 id="h-r1">Mô phỏng đủ vòng 1</h2>
          <ul className="x-list">
            <li><span>Kiến thức chung</span><span>{r1Law ? `${r1Law.correct}/60 — ${r1.lawOk ? 'đạt' : 'chưa đạt'}` : 'chưa làm'}</span></li>
            <li><span>Tiếng Anh</span><span>{englishExempt ? 'đã đánh dấu miễn' : r1Eng ? `${r1Eng.correct}/60 — ${r1.engOk ? 'đạt' : 'chưa đạt'}` : 'chưa làm'}</span></li>
          </ul>
          {r1.complete ? <p><b>{r1.passed ? 'Cả hai phần đạt ngưỡng mô phỏng.' : 'Có phần chưa đạt ngưỡng — mỗi phần phải đạt riêng.'}</b></p>
            : !r1Eng && !englishExempt && nextEnglish && <button className="btn btn-primary" onClick={() => { if (examActions.startForm(nextEnglish.id, a.round1Id)) nav(BASE + '/phong-thi') }}>Làm bài Tiếng Anh (đề {nextEnglish.id}) <Icon name="arrowRight" /></button>}
        </section>
      )}

      <section className="x-section" aria-labelledby="h-topic">
        <div className="x-section-head"><h2 id="h-topic">Theo chủ đề</h2></div>
        <div className="x-topic-table">
          {score.byTopic.sort((x, y) => x.correct / x.total - y.correct / y.total).map((t) => (
            <div key={t.topic} className="x-topic-row"><span>{topicName(t.topic)}</span><Meter value={pct(t.correct, t.total)} label={topicName(t.topic)} /><span className="tnum small">{t.correct}/{t.total}</span></div>
          ))}
        </div>
      </section>

      {recent.length > 1 && (
        <section className="x-section" aria-labelledby="h-trend">
          <div className="x-section-head"><h2 id="h-trend">So với các lần gần đây</h2></div>
          <ol className="x-trend">
            {recent.map((x) => (
              <li key={x.id} className={x.id === a.id ? 'is-current' : ''}>
                <span className="x-trend-bar" style={{ height: `${Math.max(6, pct(x.correct, x.questionIds.length))}%` }} />
                <span className="tnum small">{x.correct}</span><span className="small muted">{fmtDate(x.completedAt)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="x-section" aria-labelledby="h-review">
        <div className="x-section-head"><h2 id="h-review">Xem lại bài</h2>
          <div className="row">{wrongQs.length > 0 && <button className="btn btn-sm btn-primary" onClick={retryWrong}><Icon name="refresh" /> Luyện lại {wrongQs.length} câu sai</button>}</div></div>
        <div className="seg" role="group" aria-label="Lọc câu">
          {([['wrong', `Sai & bỏ trống (${score.wrong + score.unanswered})`], ['blank', `Bỏ trống (${score.unanswered})`], ['all', `Tất cả (${score.total})`]] as const).map(([k, l]) => <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>{l}</button>)}
        </div>
        <ol className="x-review">
          {items.map(({ q, i }) => q && <ReviewItem key={q.id} a={a} q={q} n={i + 1} saved={prep.saved.includes(q.id)} />)}
        </ol>
        {items.length === 0 && <p className="muted">Không có câu nào trong bộ lọc này.</p>}
      </section>
    </div>
  )
}

function ReviewItem({ a, q, n, saved }: { a: QuizAttempt; q: Question; n: number; saved: boolean }) {
  const chosen = a.answers[q.id]
  const ok = chosen === q.answer
  return (
    <li className={`x-review-item ${ok ? 'is-ok' : 'is-bad'}`}>
      <div className="x-q-meta"><span className="x-qno">Câu {n}</span><span className={`x-tag ${ok ? 'x-tag-ok' : 'x-tag-bad'}`}><Icon name={ok ? 'check' : 'x'} /> {ok ? 'Đúng' : chosen === undefined ? 'Bỏ trống' : 'Sai'}</span><span className="small muted">{topicName(q.topic)}</span></div>
      {q.passage && <details className="small"><summary>Xem bài đọc</summary><p className="x-passage-inline">{q.passage}</p></details>}
      <p className="x-prompt">{q.prompt}</p>
      <ul className="x-review-opts">
        {optionOrder(a.id, q.id).map((oi, pos) => (
          <li key={oi} className={oi === q.answer ? 'is-correct' : oi === chosen ? 'is-wrong' : ''}>
            <span className="x-letter">{LETTERS[pos]}</span> {q.options[oi]}
            {oi === q.answer && <span className="x-mark"><Icon name="check" /> Đáp án</span>}
            {oi === chosen && oi !== q.answer && <span className="x-mark"><Icon name="x" /> Bạn chọn</span>}
          </li>
        ))}
      </ul>
      <p className="small">{q.explanation}</p>
      <div className="row"><SourceLink q={q} /><BookmarkButton id={q.id} saved={saved} /></div>
    </li>
  )
}

export function HistoryPage() {
  useDocumentTitle('Lịch sử làm bài')
  const prep = usePrep()
  return (
    <div className="x-page x-narrow">
      <PageHead title="Lịch sử làm bài" back={{ to: BASE, label: 'Ôn thi' }} lede="Lưu 100 lần gần nhất trên thiết bị này. Sao lưu trong Cá nhân để không mất dữ liệu." />
      {prep.attempts.length === 0 ? <Empty title="Chưa có bài làm">Kết quả xuất hiện sau khi bạn hoàn thành một phiên luyện hoặc thi thử.</Empty> : (
        <ul className="x-list">
          {prep.attempts.map((a) => (
            <li key={a.id}><Link to={`${BASE}/ket-qua/${a.id}`}>
              <span><b>{a.title}</b><span className="small muted"> · {SUBJECT_LABEL[a.subject]} · {sessionKind(a) === 'mock' ? 'Thi thử' : sessionKind(a) === 'random' ? 'Đề ngẫu nhiên' : 'Luyện tập'} · {fmtDateTime(a.completedAt)}{a.submittedBy === 'timeout' ? ' · hết giờ' : ''}</span></span>
              <span className="x-score tnum">{a.correct}/{a.questionIds.length}</span>
            </Link></li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function ReviewPage() {
  useDocumentTitle('Ôn lại')
  const prep = usePrep()
  const nav = useNavigate()
  const wrong = [...BY_ID.values()].filter((q) => prep.progress[q.id]?.lastCorrect === false && q.status === 'VERIFIED')
  const saved = prep.saved.map((id) => BY_ID.get(id)).filter((q): q is Question => !!q)
  const start = (pool: Question[], title: string) => {
    if (prep.active) { if (prep.active.mode === 'exam') return nav(BASE + '/phong-thi'); if (!window.confirm('Bỏ phiên luyện tập đang dở?')) return; examActions.abandon(prep.active.id) }
    const subject = pool[0]?.subject; if (!subject) return
    const qs = pickStudy(pool.filter((q) => q.subject === subject), 20)
    if (examActions.start(subject, title, 'review', qs, qs.length, { keepOrder: true })) nav(BASE + '/luyen')
  }
  return (
    <div className="x-page x-narrow">
      <PageHead title="Ôn lại" back={{ to: BASE, label: 'Ôn thi' }} lede="Câu sai gần nhất và câu bạn đã lưu." />
      {(['law', 'english'] as const).map((s) => {
        const w = wrong.filter((q) => q.subject === s)
        return <div key={s} className="x-form"><div><h3>Câu sai · {SUBJECT_LABEL[s]}</h3><p className="small muted">{w.length} câu</p></div><button className="btn" disabled={!w.length} onClick={() => start(w, `Ôn câu sai · ${SUBJECT_LABEL[s]}`)}>Luyện</button></div>
      })}
      <section className="x-section"><div className="x-section-head"><h2>Câu đã lưu ({saved.length})</h2>{saved.length > 0 && <button className="btn btn-sm" onClick={() => start(saved, 'Câu đã lưu')}>Luyện câu đã lưu</button>}</div>
        {saved.length === 0 ? <p className="muted">Bấm “Lưu câu” trong khi luyện hoặc xem lại để thêm vào đây.</p> : (
          <ul className="x-saved">{saved.map((q) => <li key={q.id}><p className="x-prompt">{q.prompt}</p><p className="small"><b>Đáp án:</b> {q.options[q.answer]}</p><p className="small muted">{q.explanation}</p><div className="row"><SourceLink q={q} /><BookmarkButton id={q.id} saved /></div></li>)}</ul>
        )}
      </section>
    </div>
  )
}
