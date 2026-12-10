import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PATHS } from '../content/catalog'
import { lessonById } from '../content'
import { actions } from '../lib/actions'
import { useData } from '../lib/store'
import { Notice, SelectField, TextField, useDocumentTitle } from '../components/ui'
import { gradeQuiz } from '../lib/progress'
import { nowIso } from '../lib/text'

/** 5 câu đầu vào lấy từ quiz đã biên soạn — chỉ để gợi ý định hướng. */
const PLACEMENT = [
  ['L01', 'q1'], ['L04', 'q2'], ['L07', 'q1'], ['L09', 'q1'], ['L10', 'q1'],
].map(([l, q]) => ({ lessonId: l, ...lessonById.get(l)!.quiz.find((x) => x.id === q)! }))

export function OnboardingPage() {
  useDocumentTitle('Bắt đầu')
  const ob = useData((d) => d.onboarding)
  const nav = useNavigate()
  const [goal, setGoal] = useState(ob.goal)
  const [background, setBackground] = useState(ob.background || 'moi')
  const [hours, setHours] = useState(ob.hoursPerWeek)
  const [pathId, setPathId] = useState(ob.pathId)
  const [showTest, setShowTest] = useState(false)
  const [answers, setAnswers] = useState<number[]>(PLACEMENT.map(() => -1))
  const [graded, setGraded] = useState(false)
  const result = useMemo(() => gradeQuiz(PLACEMENT, answers), [answers])
  const hoursErr = hours && !/^\d{1,2}([.,]\d)?$/.test(hours.trim()) ? 'Nhập số giờ, ví dụ 3 hoặc 2,5.' : null

  const save = () => {
    if (hoursErr) return
    actions.setOnboarding({ done: true, skipped: false, goal, background, hoursPerWeek: hours.trim(), pathId, ...(graded ? { placement: { score: result.score, total: result.total, at: nowIso() } } : {}) })
    nav('/')
  }

  return (
    <div className="content reading">
      <div className="page-head">
        <div className="eyebrow">Bắt đầu · có thể bỏ qua</div>
        <h1>Bạn muốn học để làm gì?</h1>
        <p className="lede">Câu trả lời chỉ dùng để gợi ý thứ tự bài. Bạn luôn có thể học bất kỳ bài nào và đổi lộ trình sau.</p>
      </div>
      <div className="stack">
        <TextField label="Mục tiêu của bạn (không bắt buộc)" value={goal} onChange={setGoal} multiline rows={2} placeholder="Ví dụ: hiểu quy trình sản xuất để điều phối dự án truyền hình ở công ty" />
        <SelectField label="Nền tảng tự đánh giá" value={background} onChange={setBackground} options={[
          { value: 'moi', label: 'Mới bắt đầu với báo chí – truyền hình' },
          { value: 'lien-quan', label: 'Đã làm việc gần ngành (truyền thông, sự kiện, sản xuất nội dung)' },
          { value: 'trong-nganh', label: 'Đã làm trong cơ quan báo chí / đài, muốn hệ thống lại' },
        ]} />
        <TextField label="Thời gian học mỗi tuần (giờ)" value={hours} onChange={setHours} inputMode="decimal" placeholder="Ví dụ: 3" error={hoursErr} hint="Chỉ để bạn tự theo dõi. App không tạo thông báo hay chuỗi ngày học." />

        <fieldset className="card" style={{ border: '1px solid var(--line)' }}>
          <legend style={{ fontWeight: 700, padding: '0 6px' }}>Chọn lộ trình</legend>
          <div className="stack" style={{ gap: 8 }}>
            {PATHS.map((p) => (
              <label key={p.id} className="opt" style={{ marginBottom: 0 }}>
                <input type="radio" name="path" value={p.id} checked={pathId === p.id} onChange={() => setPathId(p.id)} />
                <span><b>{p.title}</b><br /><span className="small muted">{p.audience}</span></span>
              </label>
            ))}
            <label className="opt" style={{ marginBottom: 0 }}>
              <input type="radio" name="path" value="" checked={pathId === ''} onChange={() => setPathId('')} />
              <span><b>Chưa chọn — tự khám phá</b></span>
            </label>
          </div>
        </fieldset>

        <div className="card">
          <div className="spread">
            <div><h2 style={{ fontSize: '1.1rem', marginBottom: 2 }}>Bài kiểm tra đầu vào (5 câu, không bắt buộc)</h2><p className="small muted" style={{ margin: 0 }}>Chỉ là gợi ý định hướng, không chứng nhận năng lực.</p></div>
            <button className="btn btn-sm" onClick={() => setShowTest((s) => !s)} aria-expanded={showTest}>{showTest ? 'Ẩn' : 'Làm thử'}</button>
          </div>
          {showTest && (
            <div className="stack" style={{ marginTop: 16 }}>
              {PLACEMENT.map((q, qi) => (
                <div key={q.lessonId} className="quiz-q">
                  <fieldset>
                    <legend>{qi + 1}. {q.prompt}</legend>
                    {q.options.map((o, oi) => {
                      const cls = graded ? (oi === q.answer ? 'correct' : answers[qi] === oi ? 'wrong' : '') : ''
                      return (
                        <label key={oi} className={`opt ${cls}`}>
                          <input type="radio" name={`pl-${qi}`} disabled={graded} checked={answers[qi] === oi} onChange={() => setAnswers((a) => a.map((x, i) => (i === qi ? oi : x)))} />
                          <span>{o}</span>
                        </label>
                      )
                    })}
                  </fieldset>
                  {graded && <div className="explain">{q.explanation} <Link to={`/bai/${q.lessonId}`}>Bài liên quan</Link></div>}
                </div>
              ))}
              {!graded ? (
                <button className="btn btn-primary" onClick={() => setGraded(true)} disabled={answers.some((a) => a < 0)}>Xem kết quả</button>
              ) : (
                <Notice kind="info">
                  <p>Bạn trả lời đúng {result.score}/{result.total}. {result.score >= 4 ? 'Gợi ý: có thể bắt đầu từ lộ trình chuyên sâu (Sản xuất truyền hình hoặc Quản lý sản xuất).' : 'Gợi ý: lộ trình Nền tảng tổng quan sẽ giúp bạn nắm khung trước.'} Đây chỉ là gợi ý.</p>
                </Notice>
              )}
            </div>
          )}
        </div>

        <div className="row">
          <button className="btn btn-primary" onClick={save}>Lưu và bắt đầu</button>
          <button className="btn btn-ghost" onClick={() => { actions.setOnboarding({ skipped: true }); nav('/') }}>Bỏ qua</button>
        </div>
      </div>
    </div>
  )
}
