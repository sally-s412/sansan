import { useEffect } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { useDocumentTitle } from '../../components/ui'
import { BY_ID } from '../../content/exam'
import { examActions } from '../../lib/examActions'
import { optionOrder } from '../../lib/examState'
import { BASE, BookmarkButton, Feedback, Passage, SUBJECT_LABEL, topicName, usePrep } from './shared'

const LETTERS = ['A', 'B', 'C', 'D']

/** Chế độ HỌC: phản hồi ngay từng câu, có giải thích và nguồn. Không tính giờ. */
export function PracticePage() {
  const prep = usePrep()
  const nav = useNavigate()
  const s = prep.active
  useDocumentTitle(s?.title ?? 'Luyện tập')
  const id = s?.questionIds[s.current]
  useEffect(() => {
    if (!s || s.mode !== 'practice') return
    const onKey = (e: KeyboardEvent) => {
      if (/input|textarea|select/i.test((e.target as HTMLElement)?.tagName ?? '')) return
      if (e.key === 'ArrowRight') examActions.goto(s.current + 1)
      if (e.key === 'ArrowLeft') examActions.goto(s.current - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [s])
  if (!s) return <Navigate to={BASE} replace />
  if (s.mode === 'exam') return <Navigate to={BASE + '/phong-thi'} replace />
  const q = id ? BY_ID.get(id) : undefined
  if (!q || !id) return <Navigate to={BASE} replace />
  const selected = s.answers[id]
  const checked = s.checked.includes(id)
  const isLast = s.current === s.questionIds.length - 1
  const order = optionOrder(s.id, id)
  const done = s.checked.length
  const finish = () => { const r = examActions.finish(s.id); if (r) nav(`${BASE}/ket-qua/${r.id}`) }

  return (
    <div className="x-page x-practice">
      <div className="x-practice-top">
        <Link to={BASE + (s.subject === 'law' ? '/kien-thuc' : '/tieng-anh')} className="x-back"><Icon name="arrowLeft" /> {SUBJECT_LABEL[s.subject]}</Link>
        <span className="small muted">Câu <b className="tnum">{s.current + 1}</b>/{s.questionIds.length} · {done} đã kiểm tra</span>
      </div>
      <div className="x-dots" aria-hidden="true">{s.questionIds.map((qid, i) => <span key={qid} className={`${i === s.current ? 'is-current' : ''} ${s.checked.includes(qid) ? (s.answers[qid] === BY_ID.get(qid)?.answer ? 'is-ok' : 'is-bad') : ''}`} />)}</div>

      <article className={`x-question${q.passage ? ' has-passage' : ''}`}>
        {q.passage && <Passage text={q.passage} />}
        <div className="x-question-main">
          <div className="x-q-meta"><span className="x-tag">{topicName(q.topic)}</span>{q.reference && <span className="small muted">{q.reference}</span>}</div>
          <fieldset className="x-options">
            <legend className="x-prompt">{q.prompt}</legend>
            {order.map((oi, pos) => {
              const state = checked ? (oi === q.answer ? 'is-correct' : oi === selected ? 'is-wrong' : '') : ''
              return (
                <label key={oi} className={`x-option ${selected === oi ? 'is-selected' : ''} ${state}`}>
                  <input type="radio" name={`q-${id}`} checked={selected === oi} disabled={checked} onChange={() => examActions.choose(id, oi)} />
                  <span className="x-letter" aria-hidden="true">{LETTERS[pos]}</span>
                  <span className="x-option-text">{q.options[oi]}</span>
                  {state === 'is-correct' && <span className="x-mark"><Icon name="check" /> Đáp án đúng</span>}
                  {state === 'is-wrong' && <span className="x-mark"><Icon name="x" /> Bạn chọn</span>}
                </label>
              )
            })}
          </fieldset>
          {checked && <Feedback q={q} selected={selected} />}
          <div className="row"><BookmarkButton id={id} saved={prep.saved.includes(id)} /></div>
        </div>
      </article>

      <div className="x-footer">
        <button className="btn" disabled={s.current === 0} onClick={() => examActions.goto(s.current - 1)}><Icon name="arrowLeft" /> Trước</button>
        {!checked ? (
          <button className="btn btn-primary" disabled={selected === undefined} onClick={() => examActions.check(id)}>Kiểm tra</button>
        ) : isLast ? (
          <button className="btn btn-primary" onClick={finish}>Hoàn thành</button>
        ) : (
          <button className="btn btn-primary" onClick={() => examActions.goto(s.current + 1)}>Câu tiếp <Icon name="arrowRight" /></button>
        )}
      </div>
      {!isLast && done > 0 && <button className="btn btn-ghost btn-sm" onClick={finish}>Kết thúc sớm ({done} câu đã kiểm tra)</button>}
    </div>
  )
}
