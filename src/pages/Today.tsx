import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { LESSONS, learnableLessons } from '../content'
import { PATHS } from '../content/catalog'
import { useData } from '../lib/store'
import { useActiveProject } from '../lib/actions'
import { dueReviews, nextSuggestion } from '../lib/progress'
import { Icon, type IconName } from '../components/icons'
import { useDocumentTitle } from '../components/ui'
import { InstallGuide } from '../components/pwa'
import { BRAND } from '../config/brand'
import { OnAir } from '../components/OnAir'
import { capstoneSteps } from './practice/capstoneSteps'


type Tile = { to: string; icon: IconName; title: string; note: string; tone: 'pop' | 'teal' | 'sun' | 'mint' }

export function TodayPage() {
  useDocumentTitle('Trang chủ')
  const data = useData((d) => d)
  const project = useActiveProject()
  const path = PATHS.find((p) => p.id === data.onboarding.pathId)
  const suggestion = useMemo(() => nextSuggestion(data, LESSONS, path?.recommendedLessons ?? []), [data, path])
  const reviews = useMemo(() => dueReviews(data, LESSONS), [data])
  const dueNow = reviews.filter((r) => r.isDue)
  const counts = useMemo(() => {
    const ps = Object.values(data.progress)
    return { read: ps.filter((p) => p.readAt).length, quiz: ps.filter((p) => p.quiz).length, submitted: ps.filter((p) => p.submittedAt).length }
  }, [data.progress])
  const isNew = !data.onboarding.done && !data.onboarding.skipped && counts.read === 0 && data.projects.length === 0
  const prep = data.examPrep
  const examActive = prep?.active ?? null
  const lastAttempt = prep?.attempts[0]
  const wrong = Object.values(prep?.progress ?? {}).filter((p) => p.lastCorrect === false).length
  const writingDone = Object.values(prep?.writing ?? {}).filter((w) => w.submittedAt).length
  const capSteps = project ? capstoneSteps(project) : []
  const capDone = capSteps.filter((s) => s.done).length
  const hour = new Date().getHours()
  const hello = hour < 11 ? 'Chào buổi sáng' : hour < 14 ? 'Chào buổi trưa' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'

  const hero = examActive
    ? { kicker: 'Bài thi đang dở', title: examActive.title, note: `Đã trả lời ${Object.keys(examActive.answers).length}/${examActive.questionIds.length} câu`, to: examActive.mode === 'exam' ? '/on-thi/phong-thi' : '/on-thi/luyen', cta: 'Tiếp tục bài', pop: true }
    : isNew
      ? { kicker: 'Bắt đầu', title: 'Học nghiệp vụ báo chí theo lộ trình', note: 'Trả lời 3 câu hỏi, SanSan gợi ý bài đầu tiên.', to: '/bat-dau', cta: 'Chọn mục tiêu', pop: false }
      : suggestion
        ? { kicker: 'Bài tiếp theo', title: suggestion.lesson.title, note: suggestion.reason, to: `/bai/${suggestion.lesson.id}`, cta: data.progress[suggestion.lesson.id]?.readAt ? 'Tiếp tục học' : 'Học bài này', pop: false }
        : { kicker: 'Đã mở hết bài', title: 'Ôn tập hoặc thi thử', note: 'Bạn đã đi qua mọi bài đang có.', to: '/on-thi/thi-thu', cta: 'Thi thử', pop: true }

  const tiles: Tile[] = [
    { to: '/on-thi/thi-thu', icon: 'exam', title: 'Thi thử', note: lastAttempt ? `Lần gần nhất ${lastAttempt.correct}/${lastAttempt.questionIds.length}` : '60 câu · 60 phút', tone: 'pop' },
    { to: '/on-thi/on-lai', icon: 'refresh', title: 'Ôn câu sai', note: wrong ? `${wrong} câu cần ôn` : 'Chưa có câu sai', tone: 'sun' },
    { to: '/hoc-vien', icon: 'academy', title: 'Học viện', note: `${learnableLessons().length} bài để học`, tone: 'teal' },
    { to: '/on-thi/vong-2', icon: 'edit', title: 'Viết vòng 2', note: writingDone ? `Đã nộp ${writingDone} bài` : 'Đề viết và phỏng vấn', tone: 'mint' },
  ]

  return (
    <div className="content x-home">
      <header className="x-home-head">
        <p className="muted small">{new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1>{hello}, {BRAND.learnerName}</h1>
      </header>

      <section className={`x-hero${hero.pop ? ' is-pop' : ''}`} aria-label="Việc tiếp theo">
        <OnAir />
        <p className="x-hero-kicker">{hero.kicker}</p>
        <h2>{hero.title}</h2>
        <p className="x-hero-note">{hero.note}</p>
        <Link className={`btn btn-lg ${hero.pop ? 'btn-pop' : 'btn-primary'}`} to={hero.to}>{hero.cta}</Link>
      </section>

      <nav className="x-tiles" aria-label="Lối tắt">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to} className={`x-tile tone-${t.tone}`}>
            <span className="x-tile-icon"><Icon name={t.icon} /></span>
            <span className="x-tile-title">{t.title}</span>
            <span className="x-tile-note">{t.note}</span>
          </Link>
        ))}
      </nav>

      <section className="section" aria-labelledby="h-progress">
        <h2 id="h-progress" className="x-h2">Tiến độ của bạn</h2>
        {counts.read + counts.quiz + counts.submitted + (prep?.attempts.length ?? 0) === 0 ? (
          <p className="muted">Chưa có hoạt động nào được ghi nhận. Học một bài hoặc làm một đề thi thử, tiến độ sẽ hiện ở đây.</p>
        ) : (
          <div className="x-stats">
            {([['Bài đã đọc', counts.read, LESSONS.length], ['Quiz đã làm', counts.quiz, LESSONS.length], ['Đề đã thi', prep?.attempts.length ?? 0, null], ['Bài tập đã nộp', counts.submitted, null]] as [string, number, number | null][]).map(([k, v, of]) => (
              <div key={k} className="x-stat"><b className="tnum">{v}{of ? <span className="muted"> /{of}</span> : null}</b><span>{k}</span></div>
            ))}
          </div>
        )}
      </section>

      {(dueNow.length > 0 || project) && (
        <section className="section grid grid-2">
          {dueNow.length > 0 && (
            <div className="card">
              <h3>Đến hạn ôn hôm nay</h3>
              <ul className="x-plain-list">
                {dueNow.slice(0, 4).map((r) => <li key={r.lesson.id}><Link to={`/bai/${r.lesson.id}#on-tap`}>{r.lesson.title}</Link></li>)}
              </ul>
            </div>
          )}
          {project && (
            <div className="card">
              <h3>{project.title}</h3>
              <div className="meter" aria-hidden="true"><span style={{ width: `${(capDone / capSteps.length) * 100}%` }} /></div>
              <p className="small muted" style={{ marginTop: 8 }}>Hồ sơ phóng sự: {capDone}/{capSteps.length} phần</p>
              <Link className="btn btn-sm" to="/thuc-hanh/ho-so">Mở hồ sơ</Link>
            </div>
          )}
        </section>
      )}

      <div className="section row">
        <InstallGuide compact />
        {path ? <><span className="small">Mục tiêu: <b>{path.title}</b></span><Link className="btn btn-sm btn-ghost" to="/bat-dau">Đổi</Link></> : !isNew && <Link className="btn btn-sm btn-ghost" to="/bat-dau">Chọn mục tiêu</Link>}
      </div>
      <p className="small muted section">Bài học đang chờ đối chiếu nguồn gốc. <Link to="/so-tay/nguon">Xem nguồn</Link></p>
    </div>
  )
}
