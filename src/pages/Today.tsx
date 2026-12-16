import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { LESSONS, learnableLessons, readyLessons } from '../content'
import { PATHS } from '../content/catalog'
import { moduleById } from '../content/modules'
import { SCENARIOS } from '../content/scenarios'
import { useData } from '../lib/store'
import { useActiveProject } from '../lib/actions'
import { dueReviews, nextSuggestion, REVIEW_RULE_TEXT } from '../lib/progress'
import { Icon } from '../components/icons'
import { Notice, useDocumentTitle } from '../components/ui'
import { FlowArt } from '../components/art'
import { BRAND } from '../config/brand'
import { capstoneSteps } from './practice/capstoneSteps'
import { formatDate } from '../lib/text'

export function TodayPage() {
  useDocumentTitle('Hôm nay')
  const data = useData((d) => d)
  const project = useActiveProject()
  const path = PATHS.find((p) => p.id === data.onboarding.pathId)
  const suggestion = useMemo(() => nextSuggestion(data, LESSONS, path?.recommendedLessons ?? []), [data, path])
  const reviews = useMemo(() => dueReviews(data, LESSONS), [data])
  const dueNow = reviews.filter((r) => r.isDue)
  const counts = useMemo(() => {
    const ps = Object.values(data.progress)
    return { read: ps.filter((p) => p.readAt).length, quiz: ps.filter((p) => p.quiz).length, submitted: ps.filter((p) => p.submittedAt).length, reviewed: ps.filter((p) => p.reviewedAt).length }
  }, [data.progress])
  const isNew = !data.onboarding.done && !data.onboarding.skipped && counts.read === 0 && data.projects.length === 0
  const learnable = learnableLessons().length
  const ready = readyLessons().length
  const capSteps = project ? capstoneSteps(project) : []
  const capDone = capSteps.filter((s) => s.done).length
  const lastRun = data.scenarioRuns[0]

  return (
    <div className="content">
      <section className="hero card feature" style={{ marginBottom: 24 }}>
        <div>
          <div className="eyebrow">Hôm nay · {new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <h1>Chào {BRAND.learnerName}.</h1>
          <p className="lede">Học nghiệp vụ báo chí – truyền hình theo cách một ê-kíp làm việc: biết ai làm gì, đầu vào – đầu ra là gì, ai duyệt, và tự tay làm hồ sơ sản xuất.</p>
          {isNew ? (
            <div className="row">
              <Link className="btn btn-primary" to="/bat-dau">Chọn mục tiêu học (1 phút) <Icon name="arrowRight" /></Link>
              <Link className="btn" to="/lo-trinh">Tự khám phá lộ trình</Link>
            </div>
          ) : suggestion ? (
            <div className="stack" style={{ gap: 10 }}>
              <div className="small muted">Bước tiếp theo gợi ý — {suggestion.reason}</div>
              <div className="row">
                <Link className="btn btn-primary" to={`/bai/${suggestion.lesson.id}`}>{data.progress[suggestion.lesson.id]?.readAt ? 'Tiếp tục' : 'Học'}: {suggestion.lesson.title} <Icon name="arrowRight" /></Link>
              </div>
            </div>
          ) : (
            <p>Bạn đã mở tất cả bài hiện có. Hãy làm hồ sơ capstone hoặc ôn tập.</p>
          )}
        </div>
        <FlowArt />
      </section>

      <section className="card row" style={{ marginBottom: 24, justifyContent: 'space-between', borderColor: 'var(--accent)', background: 'var(--accent-soft)', flexWrap: 'wrap' }}>
        <div><div className="eyebrow">VOV · VTC News</div><h2 style={{ margin: '6px 0' }}>Luyện thi tuyển viên chức</h2><p className="small muted" style={{ margin: 0 }}>Kiến thức chung, tiếng Anh, thi viết nghiệp vụ — học theo nguồn và ôn theo tiến độ.</p></div>
        <Link className="btn btn-primary" to="/on-thi">Mở khu vực ôn thi <Icon name="arrowRight" /></Link>
      </section>

      <div className="grid grid-3">
        <section className="card" aria-labelledby="h-goal">
          <h2 id="h-goal" style={{ fontSize: '1.1rem' }}>Mục tiêu</h2>
          {path ? (
            <>
              <p style={{ fontWeight: 600, marginBottom: 4 }}>{path.title}</p>
              <p className="small muted">{path.goal}</p>
              <ol className="small" style={{ paddingLeft: 18 }}>
                {path.recommendedLessons.map((id) => {
                  const l = LESSONS.find((x) => x.id === id)!
                  const p = data.progress[id]
                  return <li key={id}><Link to={`/bai/${id}`}>{l.title}</Link>{p?.quiz ? ' · đã làm quiz' : p?.readAt ? ' · đã đọc' : ''}</li>
                })}
              </ol>
              {data.onboarding.hoursPerWeek && <p className="small muted">Thời gian bạn dự định: {data.onboarding.hoursPerWeek} giờ/tuần.</p>}
              <Link to="/bat-dau" className="small">Đổi mục tiêu / lộ trình</Link>
            </>
          ) : (
            <>
              <p className="muted">Chưa chọn lộ trình. Bạn vẫn có thể học bất kỳ bài nào.</p>
              <Link to="/bat-dau" className="btn btn-sm">Chọn lộ trình</Link>
            </>
          )}
        </section>

        <section className="card" aria-labelledby="h-review">
          <h2 id="h-review" style={{ fontSize: '1.1rem' }}>Ôn tập</h2>
          {reviews.length === 0 ? (
            <p className="muted">Chưa có bài cần ôn. Bài xuất hiện ở đây sau khi bạn làm quiz.</p>
          ) : (
            <ul className="small" style={{ paddingLeft: 18 }}>
              {reviews.slice(0, 5).map((r) => (
                <li key={r.lesson.id}>
                  <Link to={`/bai/${r.lesson.id}#on-tap`}>{r.lesson.title}</Link> — {r.isDue ? <b className="state-under">đến hạn</b> : `hạn ${formatDate(r.due.toISOString())}`} (quiz gần nhất {r.progress.quiz!.lastScore}/{r.progress.quiz!.total})
                </li>
              ))}
            </ul>
          )}
          {dueNow.length > 0 && <p className="small"><b>{dueNow.length}</b> bài đến hạn hôm nay.</p>}
          <details className="small muted"><summary>Quy tắc gợi ý ôn</summary><p>{REVIEW_RULE_TEXT}</p></details>
        </section>

        <section className="card" aria-labelledby="h-practice">
          <h2 id="h-practice" style={{ fontSize: '1.1rem' }}>Thực hành</h2>
          {project ? (
            <>
              <p style={{ fontWeight: 600, marginBottom: 4 }}>{project.title}</p>
              <div className="meter" aria-hidden="true"><span style={{ width: `${(capDone / capSteps.length) * 100}%` }} /></div>
              <p className="small muted" style={{ marginTop: 6 }}>Hồ sơ capstone: {capDone}/{capSteps.length} phần có nội dung.</p>
              <Link className="btn btn-sm" to="/thuc-hanh/ho-so">Mở hồ sơ</Link>
            </>
          ) : (
            <>
              <p className="muted">Chưa có hồ sơ sản xuất. Capstone: từ đề tài đến hồ sơ phóng sự 3 phút.</p>
              <Link className="btn btn-sm" to="/thuc-hanh">Bắt đầu hồ sơ</Link>
            </>
          )}
          {lastRun && <p className="small muted" style={{ marginTop: 10 }}>Tình huống gần nhất: {SCENARIOS.find((s) => s.id === lastRun.scenarioId)?.title}{lastRun.completedAt ? ' (đã xong)' : ' (đang dở)'}</p>}
        </section>
      </div>

      <section className="section" aria-labelledby="h-record">
        <h2 id="h-record">Hồ sơ học tập thật của bạn</h2>
        {counts.read + counts.quiz + counts.submitted === 0 ? (
          <p className="muted">Chưa có hoạt động nào được ghi nhận — số liệu sẽ xuất hiện khi bạn đọc bài, làm quiz hoặc nộp bài. SanSan không tạo chuỗi ngày học hay điểm thành thạo giả.</p>
        ) : (
          <div className="grid grid-3">
            {[
              ['Bài đã đánh dấu đọc', counts.read],
              ['Bài đã làm quiz', counts.quiz],
              ['Bài tập đã nộp', counts.submitted],
              ['Lần ôn đã ghi', counts.reviewed],
            ].map(([k, v]) => (
              <div key={k} className="card card-tight"><div className="small muted">{k}</div><div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{v} <span className="small muted">/ {LESSONS.length}</span></div></div>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <Notice kind="review">
          <p><b>Trạng thái học liệu:</b> {learnable} bài có nội dung đầy đủ để học; {ready} bài đã được đối chiếu với nguồn gốc. Ở đợt xây dựng này, các nguồn tham chiếu chưa truy cập được nên mọi bài đang mang nhãn “Chờ đối chiếu nguồn”. Học phần {['M07', 'M10'].map((m) => moduleById.get(m)!.title).join(', ')} chưa có bài. <Link to="/so-tay/nguon">Xem sổ đăng ký nguồn</Link>.</p>
        </Notice>
      </section>
    </div>
  )
}
