import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { MODULES, moduleById, AVAILABILITY_LABEL } from '../content/modules'
import { lessonsOfModule, lessonMinutes } from '../content'
import { PATHS } from '../content/catalog'
import { sourceById } from '../content/sources'
import { useData } from '../lib/store'
import { AvailabilityBadge, Empty, LessonStatusBadge, Notice, SelectField, useDocumentTitle } from '../components/ui'
import { Icon } from '../components/icons'
import { NotFound } from './NotFound'
import type { ModuleAvailability } from '../content/types'

const TOPIC_LABEL: Record<string, string> = {
  'the-loai': 'Thể loại', 'gia-tri-tin': 'Giá trị tin', 'cong-chung': 'Công chúng', 'xac-minh': 'Xác minh', 'dao-duc': 'Đạo đức', 'sua-sai': 'Sửa sai',
  'to-chuc': 'Tổ chức', 'vai-tro': 'Vai trò', 'phoi-hop': 'Phối hợp', 'de-tai': 'Đề tài', pitch: 'Pitch', 'phong-van': 'Phỏng vấn', viet: 'Viết',
  'bien-tap': 'Biên tập', 'hinh-anh': 'Hình ảnh', 'shot-list': 'Shot list', 'ky-thuat': 'Kỹ thuật', 'san-xuat': 'Sản xuất', 'kich-ban': 'Kịch bản',
  duyet: 'Duyệt', rundown: 'Rundown', 'truc-tiep': 'Trực tiếp', 'da-nen-tang': 'Đa nền tảng', 'quan-ly': 'Quản lý', 'ke-hoach': 'Kế hoạch',
}

export function PathPage() {
  useDocumentTitle('Lộ trình')
  const progress = useData((d) => d.progress)
  const chosen = useData((d) => d.onboarding.pathId)
  const [params, setParams] = useSearchParams()
  const pathId = params.get('path') ?? chosen ?? ''
  const [avail, setAvail] = useState<'all' | ModuleAvailability>('all')
  const [topic, setTopic] = useState('all')
  const [level, setLevel] = useState<'all' | 'nen-tang' | 'trung-cap'>('all')
  const path = PATHS.find((p) => p.id === pathId)
  const topics = useMemo(() => [...new Set(MODULES.flatMap((m) => m.topics))], [])

  const ordered = path ? [...path.steps.map((s) => moduleById.get(s.moduleId)!), ...MODULES.filter((m) => !path.steps.some((s) => s.moduleId === m.id))] : MODULES
  const shown = ordered.filter((m) =>
    (avail === 'all' || m.availability === avail) &&
    (topic === 'all' || m.topics.includes(topic)) &&
    (level === 'all' || lessonsOfModule(m.id).some((l) => l.level === level)),
  )

  return (
    <div className="content">
      <div className="page-head">
        <div className="eyebrow">Lộ trình · 12 học phần</div>
        <h1>Bản đồ kiến thức</h1>
        <p className="lede">Mười hai học phần bao quát nghề. Bản hiện tại có 12 bài học hoàn chỉnh; các học phần còn lại được đánh dấu rõ là đang biên soạn hoặc chưa đủ nguồn. Bạn có thể học tự do, không bị khóa theo thứ tự.</p>
      </div>

      <div className="tabs" role="group" aria-label="Chọn lộ trình để sắp xếp bản đồ">
        <button className="tab" aria-selected={!path} onClick={() => setParams({})}>Tất cả học phần</button>
        {PATHS.map((p) => <button key={p.id} className="tab" aria-selected={pathId === p.id} onClick={() => setParams({ path: p.id })}>{p.title}{chosen === p.id ? ' · của bạn' : ''}</button>)}
      </div>

      {path && (
        <div className="card is-muted" style={{ marginBottom: 20 }}>
          <p style={{ marginBottom: 6 }}><b>{path.title}:</b> {path.goal}</p>
          <ol className="small" style={{ margin: 0, paddingLeft: 18 }}>
            {path.steps.map((s) => <li key={s.moduleId}><Link to={`/lo-trinh/${s.moduleId}`}>{moduleById.get(s.moduleId)!.title}</Link> — {s.why}</li>)}
          </ol>
        </div>
      )}

      <div className="filters" role="search" aria-label="Lọc học phần">
        <SelectField label="Trạng thái học liệu" value={avail} onChange={setAvail} options={[{ value: 'all', label: 'Tất cả' }, ...(['learnable', 'in-progress', 'needs-sources'] as const).map((a) => ({ value: a, label: AVAILABILITY_LABEL[a] }))]} />
        <SelectField label="Chủ đề" value={topic} onChange={setTopic} options={[{ value: 'all', label: 'Tất cả' }, ...topics.map((t) => ({ value: t, label: TOPIC_LABEL[t] ?? t }))]} />
        <SelectField label="Mức độ bài" value={level} onChange={setLevel} options={[{ value: 'all', label: 'Tất cả' }, { value: 'nen-tang', label: 'Nền tảng' }, { value: 'trung-cap', label: 'Trung cấp' }]} />
      </div>
      <p className="small muted" role="status">{shown.length} học phần phù hợp.</p>

      {shown.length === 0 ? (
        <Empty title="Không có học phần phù hợp bộ lọc."><button className="btn btn-sm" onClick={() => { setAvail('all'); setTopic('all'); setLevel('all') }}>Xóa bộ lọc</button></Empty>
      ) : (
        <div className="grid grid-3">
          {shown.map((m) => {
            const ls = lessonsOfModule(m.id)
            const inPath = path?.steps.findIndex((s) => s.moduleId === m.id) ?? -1
            return (
              <Link key={m.id} to={`/lo-trinh/${m.id}`} className={`card card-link module-card ${m.availability !== 'learnable' ? 'is-muted' : ''}`}>
                <div className="spread"><span className="module-code">{m.code}{inPath >= 0 ? ` · bước ${inPath + 1}` : ''}</span><AvailabilityBadge a={m.availability} /></div>
                <h3>{m.title}</h3>
                <p className="small muted" style={{ margin: 0 }}>{m.description}</p>
                {ls.length > 0 ? (
                  <>
                    <div className="cue-strip" aria-hidden="true">
                      {ls.map((l) => <span key={l.id} className={progress[l.id]?.quiz ? 'on' : progress[l.id]?.readAt ? 'half' : ''} />)}
                    </div>
                    <span className="small">{ls.length} bài · {ls.filter((l) => progress[l.id]?.readAt).length} đã đọc · {ls.filter((l) => progress[l.id]?.quiz).length} đã làm quiz</span>
                  </>
                ) : (
                  <span className="small muted">Chưa có bài học. Xem dàn bài dự kiến.</span>
                )}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function ModulePage() {
  const { moduleId = '' } = useParams()
  const m = moduleById.get(moduleId)
  const progress = useData((d) => d.progress)
  useDocumentTitle(m?.title ?? 'Không tìm thấy')
  if (!m) return <NotFound />
  const ls = lessonsOfModule(m.id)
  return (
    <div className="content">
      <nav className="small" aria-label="Breadcrumb"><Link to="/lo-trinh">Lộ trình</Link> / {m.code}</nav>
      <div className="page-head" style={{ marginTop: 10 }}>
        <div className="eyebrow">{m.code} · {m.en} <AvailabilityBadge a={m.availability} /></div>
        <h1>{m.title}</h1>
        <p className="lede">{m.description}</p>
      </div>
      {m.note && <div style={{ marginBottom: 20 }}><Notice kind="review">{m.note}</Notice></div>}
      <div className="grid grid-2">
        <section className="card">
          <h2 style={{ fontSize: '1.1rem' }}>Chuẩn đầu ra {m.availability !== 'learnable' && '(dự kiến)'}</h2>
          <ul>{m.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
          {m.prerequisites.length > 0 && <p className="small">Nên học trước: {m.prerequisites.map((p) => <Link key={p} className="chip" to={`/lo-trinh/${p}`}>{moduleById.get(p)!.title}</Link>)}</p>}
        </section>
        <section className="card">
          <h2 style={{ fontSize: '1.1rem' }}>Dàn bài học phần</h2>
          <ol>{m.outline.map((o) => <li key={o}>{o}</li>)}</ol>
          <p className="small muted">Dàn bài là cấu trúc biên soạn của SanSan, không sao chép chương trình của trường nào.</p>
        </section>
      </div>

      <section className="section">
        <h2>Bài học</h2>
        {ls.length === 0 ? (
          <Empty title="Học phần này chưa có bài học.">{m.availability === 'needs-sources' ? <p className="small">Cần đọc tài liệu nguồn phù hợp trước khi biên soạn — SanSan không lấp bằng nội dung thiếu căn cứ.</p> : <p className="small">Đang biên soạn.</p>}</Empty>
        ) : (
          <div className="stack">
            {ls.map((l) => {
              const p = progress[l.id]
              return (
                <Link key={l.id} to={`/bai/${l.id}`} className="card card-link">
                  <div className="spread"><span className="module-code">{l.id} · {l.level === 'nen-tang' ? 'Nền tảng' : 'Trung cấp'} · ~{lessonMinutes(l)} phút</span><LessonStatusBadge s={l.status} /></div>
                  <h3 style={{ marginTop: 6 }}>{l.title}</h3>
                  <p className="small muted" style={{ marginBottom: 8 }}>{l.summary}</p>
                  <div className="ticks">
                    <span className={`tick ${p?.readAt ? 'on' : ''}`}>{p?.readAt && <Icon name="check" />}Đã đọc</span>
                    <span className={`tick ${p?.quiz ? 'on' : ''}`}>{p?.quiz && <Icon name="check" />}Quiz{p?.quiz ? ` ${p.quiz.lastScore}/${p.quiz.total}` : ''}</span>
                    <span className={`tick ${p?.submittedAt ? 'on' : ''}`}>{p?.submittedAt && <Icon name="check" />}Đã nộp bài</span>
                    <span className={`tick ${p?.reviewedAt ? 'on' : ''}`}>{p?.reviewedAt && <Icon name="check" />}Đã ôn</span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      <section className="section">
        <h2>Nguồn dùng để mapping chương trình</h2>
        <p className="small muted">Chỉ dùng để đối chiếu định hướng, không chứng minh từng chi tiết kỹ thuật. Trạng thái đối chiếu hiển thị trung thực.</p>
        <ul className="ref-list">
          {m.mappingRefs.map((r) => {
            const s = sourceById.get(r.sourceId)!
            return (
              <li key={r.sourceId} className="ref-item">
                <span className="ref-id">{s.id}</span>
                <span><b>{s.organization}</b> — {s.title}<br /><span className="small">{r.supports}</span><br /><span className={`badge ${r.verified ? 'badge-learn' : 'badge-review'}`} style={{ marginTop: 6 }}>{r.verified ? 'Đã đối chiếu' : 'Chưa đối chiếu'}</span> <Link className="small" to={`/so-tay/nguon#${s.id}`}>Chi tiết nguồn</Link></span>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
