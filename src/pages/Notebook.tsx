import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { GLOSSARY } from '../content/catalog'
import { lessonById } from '../content'
import { roleById } from '../content/roles'
import { SOURCES, sourceById, SOURCE_KIND_LABEL } from '../content/sources'
import { workflowById } from '../content/workflows'
import { actions } from '../lib/actions'
import { useData } from '../lib/store'
import { fold, formatDate, formatDateTime } from '../lib/text'
import { Empty, ExternalLink, Notice, useDocumentTitle } from '../components/ui'
import { Icon } from '../components/icons'
import type { BookmarkKind } from '../lib/schema'

const TABS = [
  { id: 'ghi-chu', label: 'Ghi chú' },
  { id: 'da-luu', label: 'Đã lưu' },
  { id: 'thuat-ngu', label: 'Thuật ngữ' },
  { id: 'bai-lam', label: 'Bài làm' },
  { id: 'nguon', label: 'Thư viện nguồn' },
] as const

function Notes() {
  const notes = useData((d) => d.notes)
  const [q, setQ] = useState('')
  const shown = notes.filter((n) => !q || fold(n.title + ' ' + n.body).includes(fold(q)))
  return (
    <div className="stack">
      <div className="row">
        <button className="btn btn-primary btn-sm" onClick={() => { const id = actions.addNote(undefined, 'Ghi chú mới', ''); requestAnimationFrame(() => document.getElementById(`nb-${id}`)?.focus()) }}><Icon name="plus" /> Ghi chú mới</button>
        {notes.length > 0 && <input className="input" style={{ maxWidth: 280 }} aria-label="Lọc ghi chú" placeholder="Lọc ghi chú…" value={q} onChange={(e) => setQ(e.target.value)} />}
      </div>
      {notes.length === 0 ? (
        <Empty icon="note" title="Chưa có ghi chú.">Mở một bài học và bấm “Ghi chú” để ghi bên cạnh nội dung.</Empty>
      ) : shown.length === 0 ? (
        <p className="muted" role="status">Không có ghi chú khớp “{q}”.</p>
      ) : (
        <div className="grid grid-2">
          {shown.map((n) => (
            <div key={n.id} className="card stack" style={{ gap: 8 }}>
              <label className="sr-only" htmlFor={`nbt-${n.id}`}>Tiêu đề</label>
              <input id={`nbt-${n.id}`} className="input" style={{ fontWeight: 600 }} value={n.title} onChange={(e) => actions.updateNote(n.id, { title: e.target.value })} />
              <label className="sr-only" htmlFor={`nb-${n.id}`}>Nội dung</label>
              <textarea id={`nb-${n.id}`} className="textarea" rows={4} value={n.body} onChange={(e) => actions.updateNote(n.id, { body: e.target.value })} />
              <div className="spread small muted">
                <span>{n.lessonId && <><Link to={`/bai/${n.lessonId}`}>{lessonById.get(n.lessonId)?.title}</Link> · </>}{formatDateTime(n.updatedAt)}</span>
                <button className="btn btn-sm btn-ghost" onClick={() => { if (confirm('Xóa ghi chú này?')) actions.deleteNote(n.id) }}>Xóa</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function bookmarkTarget(kind: BookmarkKind, id: string): { title: string; href: string } | null {
  if (kind === 'lesson') { const l = lessonById.get(id); return l ? { title: l.title, href: `/bai/${id}` } : null }
  if (kind === 'role') { const r = roleById.get(id); return r ? { title: r.name, href: `/toa-soan/vai-tro/${id}` } : null }
  if (kind === 'term') { const t = GLOSSARY.find((x) => x.id === id); return t ? { title: t.term, href: `/so-tay/thuat-ngu#${id}` } : null }
  if (kind === 'source') { const s = sourceById.get(id); return s ? { title: s.title, href: `/so-tay/nguon#${id}` } : null }
  const w = workflowById.get(id)
  return w ? { title: w.title, href: `/toa-soan?flow=${id}` } : null
}
const KIND_LABEL: Record<BookmarkKind, string> = { lesson: 'Bài học', role: 'Vai trò', term: 'Thuật ngữ', source: 'Nguồn', workflow: 'Quy trình' }

function Bookmarks() {
  const bms = useData((d) => d.bookmarks)
  if (bms.length === 0) return <Empty icon="bookmark" title="Chưa lưu mục nào.">Bấm “Lưu” ở bài học, vai trò, thuật ngữ hoặc nguồn.</Empty>
  return (
    <ul className="ref-list">
      {bms.map((b) => {
        const t = bookmarkTarget(b.kind, b.refId)
        return (
          <li key={b.id} className="ref-item spread">
            <span><span className="small muted">{KIND_LABEL[b.kind]} · {formatDate(b.createdAt)}</span><br />{t ? <Link to={t.href}>{t.title}</Link> : <span className="muted">Mục không còn tồn tại ({b.refId})</span>}</span>
            <button className="btn btn-sm btn-ghost" onClick={() => actions.toggleBookmark(b.kind, b.refId)}>Bỏ lưu</button>
          </li>
        )
      })}
    </ul>
  )
}

function Glossary() {
  const [q, setQ] = useState('')
  const bms = useData((d) => d.bookmarks)
  const shown = useMemo(() => GLOSSARY.filter((t) => !q || fold(`${t.term} ${t.en ?? ''} ${t.definition}`).includes(fold(q))), [q])
  return (
    <div className="stack">
      <div className="field" style={{ maxWidth: 360 }}>
        <label htmlFor="gl-q">Lọc thuật ngữ (có/không dấu)</label>
        <input id="gl-q" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ví dụ: duong gang, B-roll" />
      </div>
      <p className="small muted" role="status">{shown.length} thuật ngữ.</p>
      {shown.length === 0 ? <Empty icon="search" title={`Không có thuật ngữ khớp “${q}”.`} /> : (
        <dl className="term-list">
          {shown.map((t) => {
            const saved = bms.some((b) => b.kind === 'term' && b.refId === t.id)
            return (
              <div key={t.id} id={t.id} className="term card card-tight" style={{ borderLeft: '3px solid var(--accent)' }}>
                <dt className="spread"><b>{t.term}{t.en && <span className="muted" style={{ fontWeight: 400 }}> · {t.en}</span>}</b><button className="icon-btn" aria-pressed={saved} aria-label={saved ? `Bỏ lưu ${t.term}` : `Lưu ${t.term}`} onClick={() => actions.toggleBookmark('term', t.id)}><Icon name={saved ? 'bookmarkFill' : 'bookmark'} /></button></dt>
                <dd style={{ margin: 0 }}>{t.definition}{t.lessonId && <> <Link className="small" to={`/bai/${t.lessonId}`}>Bài: {lessonById.get(t.lessonId)!.title}</Link></>}</dd>
              </div>
            )
          })}
        </dl>
      )}
    </div>
  )
}

function Submissions() {
  const subs = useData((d) => d.submissions)
  const progress = useData((d) => d.progress)
  const projects = useData((d) => d.projects)
  return (
    <div className="stack">
      {subs.length === 0 ? <Empty icon="practice" title="Chưa có bài làm.">Bài tập ứng dụng ở cuối mỗi bài học sẽ được lưu tại đây.</Empty> : (
        <ul className="ref-list">
          {subs.map((s) => {
            const l = lessonById.get(s.lessonId)
            const rated = Object.keys(s.selfAssessment).length
            return (
              <li key={s.id} className="ref-item" style={{ display: 'block' }}>
                <div className="spread"><Link to={`/bai/${s.lessonId}#bai-tap`}><b>{l?.title ?? s.lessonId}</b></Link><span className="small muted">{progress[s.lessonId]?.submittedAt ? `Đã nộp ${formatDateTime(progress[s.lessonId]!.submittedAt!)}` : 'Nháp'} · tự đánh giá {rated} tiêu chí</span></div>
                <p className="small" style={{ whiteSpace: 'pre-wrap', margin: '6px 0 0', maxHeight: '6.5em', overflow: 'hidden' }}>{s.text || <span className="muted">(trống)</span>}</p>
              </li>
            )
          })}
        </ul>
      )}
      <h3>Hồ sơ sản xuất</h3>
      {projects.length === 0 ? <p className="muted">Chưa có hồ sơ. <Link to="/thuc-hanh">Mở Phòng thực hành</Link>.</p> : <ul>{projects.map((p) => <li key={p.id}><button className="btn btn-sm btn-ghost" onClick={() => actions.setActiveProject(p.id)}>{p.title}</button> — sửa {formatDateTime(p.updatedAt)} · <Link to="/thuc-hanh/ho-so" onClick={() => actions.setActiveProject(p.id)}>mở hồ sơ</Link></li>)}</ul>}
    </div>
  )
}

function Sources() {
  const bms = useData((d) => d.bookmarks)
  const loc = useLocation()
  useEffect(() => { if (loc.hash) document.getElementById(loc.hash.slice(1))?.scrollIntoView() }, [loc.hash])
  const groups: { title: string; ids: string[] }[] = [
    { title: 'Chương trình đào tạo và mô tả học phần (mapping chương trình)', ids: SOURCES.filter((s) => ['curriculum', 'course-description', 'institution', 'course-catalog'].includes(s.kind)).map((s) => s.id) },
    { title: 'Hướng dẫn tác nghiệp (tutorial) và chính sách sử dụng', ids: SOURCES.filter((s) => ['tutorial', 'policy'].includes(s.kind)).map((s) => s.id) },
    { title: 'Chuẩn nghề và hồ sơ nghề', ids: SOURCES.filter((s) => ['professional-standard', 'job-profile'].includes(s.kind)).map((s) => s.id) },
    { title: 'Pháp luật Việt Nam', ids: SOURCES.filter((s) => s.kind === 'law').map((s) => s.id) },
  ]
  return (
    <div className="stack">
      <Notice kind="review">
        <p><b>Minh bạch:</b> ở đợt xây dựng ngày 10/12/2026, môi trường không truy cập được các trang dưới đây (mạng bị chặn). Vì vậy “Ngày kiểm tra” để trống và mọi tham chiếu đều “Chưa đối chiếu”. Học liệu biên soạn của SanSan và tình huống giả định được gắn nhãn riêng; nguồn ở đây chỉ để đọc thêm và đối chiếu. Link còn sống không chứng minh nội dung đúng.</p>
      </Notice>
      {groups.map((g) => (
        <section key={g.title}>
          <h3>{g.title}</h3>
          <ul className="ref-list">
            {g.ids.map((id) => {
              const s = sourceById.get(id)!
              const saved = bms.some((b) => b.kind === 'source' && b.refId === id)
              return (
                <li key={id} id={id} className="ref-item">
                  <span className="ref-id">{id}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="spread"><b>{s.title}</b><button className="icon-btn" aria-pressed={saved} aria-label={saved ? 'Bỏ lưu nguồn' : 'Lưu nguồn'} onClick={() => actions.toggleBookmark('source', id)}><Icon name={saved ? 'bookmarkFill' : 'bookmark'} /></button></div>
                    <div className="small">{s.organization} · {SOURCE_KIND_LABEL[s.kind]} · {s.language === 'vi' ? 'Tiếng Việt' : 'Tiếng Anh'} · {s.geographicContext}</div>
                    <dl className="small" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '2px 12px', margin: '8px 0' }}>
                      <dt className="muted">Dùng để</dt><dd style={{ margin: 0 }}>{s.intendedUse}</dd>
                      <dt className="muted">Quyền sử dụng</dt><dd style={{ margin: 0 }}>{s.usageRights}</dd>
                      <dt className="muted">Giới hạn</dt><dd style={{ margin: 0 }}>{s.limitations}</dd>
                      <dt className="muted">Ngày kiểm tra</dt><dd style={{ margin: 0 }}>{s.checkedAt ?? 'Chưa kiểm tra được'}{s.initialResearchDate && ` (trong danh sách nghiên cứu ban đầu ngày ${s.initialResearchDate})`}</dd>
                      {s.lastAttempt && <><dt className="muted">Lần thử gần nhất</dt><dd style={{ margin: 0 }}>{s.lastAttempt.date}: {s.lastAttempt.result}</dd></>}
                    </dl>
                    <span className={`badge ${s.accessStatus === 'verified' ? 'badge-learn' : 'badge-review'}`} style={{ marginRight: 8 }}>{s.accessStatus === 'verified' ? 'Đã đọc' : 'Chưa truy cập được'}</span>
                    <ExternalLink href={s.url}>Mở trang gốc</ExternalLink>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

export function NotebookPage() {
  const { tab = 'ghi-chu' } = useParams()
  const nav = useNavigate()
  const active = TABS.find((t) => t.id === tab)?.id ?? 'ghi-chu'
  useDocumentTitle(`Sổ tay · ${TABS.find((t) => t.id === active)!.label}`)
  return (
    <div className="content">
      <div className="page-head">
        <div className="eyebrow">Sổ tay</div>
        <h1>Ghi chú, mục đã lưu, thuật ngữ, bài làm và nguồn</h1>
      </div>
      <div className="tabs" role="tablist" aria-label="Mục của Sổ tay">
        {TABS.map((t) => <button key={t.id} role="tab" className="tab" aria-selected={t.id === active} onClick={() => nav(`/so-tay/${t.id}`)}>{t.label}</button>)}
      </div>
      <div role="tabpanel" aria-label={TABS.find((t) => t.id === active)!.label}>
        {active === 'ghi-chu' && <Notes />}
        {active === 'da-luu' && <Bookmarks />}
        {active === 'thuat-ngu' && <Glossary />}
        {active === 'bai-lam' && <Submissions />}
        {active === 'nguon' && <Sources />}
      </div>
    </div>
  )
}
