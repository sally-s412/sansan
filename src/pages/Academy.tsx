import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { LESSONS, lessonsOfModule } from '../content'
import { MODULES, AVAILABILITY_LABEL } from '../content/modules'
import { PATHS } from '../content/catalog'
import { useData } from '../lib/store'
import { dueReviews, nextSuggestion } from '../lib/progress'
import { Icon } from '../components/icons'
import { useDocumentTitle } from '../components/ui'

/** Học viện: điểm vào cho lộ trình, học phần, bài học và bản đồ tòa soạn. */
export function AcademyPage() {
  useDocumentTitle('Học viện')
  const data = useData((d) => d)
  const path = PATHS.find((p) => p.id === data.onboarding.pathId)
  const suggestion = useMemo(() => nextSuggestion(data, LESSONS, path?.recommendedLessons ?? []), [data, path])
  const due = useMemo(() => dueReviews(data, LESSONS).filter((r) => r.isDue), [data])
  const read = Object.values(data.progress).filter((p) => p.readAt).length

  return (
    <div className="content">
      <div className="page-head">
        <div className="eyebrow">Học viện</div>
        <h1>Học nghiệp vụ báo chí – truyền hình</h1>
        <p className="lede">12 học phần theo cách một ê-kíp làm việc. Bài học có mục tiêu, tình huống giả định, quiz và bài tập tự chấm.</p>
      </div>

      <section className="x-continue-card" aria-label="Tiếp tục học">
        <div>
          <div className="eyebrow">{suggestion ? 'Bài tiếp theo' : 'Tiến độ'}</div>
          <h2>{suggestion ? suggestion.lesson.title : 'Bạn đã mở tất cả bài hiện có'}</h2>
          <p className="small muted">{suggestion ? suggestion.reason : 'Ôn tập hoặc làm hồ sơ capstone trong Studio.'} · {read}/{LESSONS.length} bài đã đọc{due.length ? ` · ${due.length} bài đến hạn ôn` : ''}</p>
        </div>
        {suggestion ? <Link className="btn btn-primary" to={`/bai/${suggestion.lesson.id}`}>{data.progress[suggestion.lesson.id]?.readAt ? 'Tiếp tục' : 'Học'} <Icon name="arrowRight" /></Link>
          : <Link className="btn btn-primary" to="/thuc-hanh">Mở Studio</Link>}
      </section>

      <div className="grid grid-2 section" style={{ marginTop: 20 }}>
        <Link to="/lo-trinh" className="card card-link"><div className="row"><Icon name="path" /><h2 style={{ fontSize: '1.1rem', margin: 0 }}>Lộ trình &amp; học phần</h2></div><p className="small muted" style={{ marginTop: 8 }}>{path ? `Lộ trình đang chọn: ${path.title}.` : 'Chưa chọn lộ trình — có thể học bất kỳ bài nào.'}</p></Link>
        <Link to="/toa-soan" className="card card-link"><div className="row"><Icon name="newsroom" /><h2 style={{ fontSize: '1.1rem', margin: 0 }}>Bản đồ tòa soạn</h2></div><p className="small muted" style={{ marginTop: 8 }}>Vai trò, đầu vào – đầu ra, ai duyệt, quy trình phối hợp.</p></Link>
      </div>

      <section className="section" aria-labelledby="h-mod">
        <h2 id="h-mod">Học phần</h2>
        <ol className="x-modlist">
          {MODULES.map((m) => {
            const ls = lessonsOfModule(m.id)
            const done = ls.filter((l) => data.progress[l.id]?.readAt).length
            return (
              <li key={m.id}><Link to={`/lo-trinh/${m.id}`}>
                <span className="x-modcode tnum">{m.code}</span>
                <span className="x-modtitle"><b>{m.title}</b><span className="small muted">{ls.length ? `${done}/${ls.length} bài đã đọc` : AVAILABILITY_LABEL[m.availability]}</span></span>
                <Icon name="arrowRight" />
              </Link></li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
