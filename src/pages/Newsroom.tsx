import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { WORKFLOWS } from '../content/workflows'
import { ROLES, roleById } from '../content/roles'
import { lessonById } from '../content'
import { templateById } from '../content/catalog'
import { sourceById } from '../content/sources'
import type { Workflow, WorkflowStep } from '../content/types'
import { actions } from '../lib/actions'
import { useData } from '../lib/store'
import { Icon } from '../components/icons'
import { Notice, SimBadge, useDocumentTitle } from '../components/ui'
import { NotFound } from './NotFound'

const RoleChip = ({ id }: { id: string }) => <Link className="chip" to={`/toa-soan/vai-tro/${id}`}><Icon name="role" size={14} /> {roleById.get(id)?.name ?? id}</Link>

function StepPanel({ wf, step }: { wf: Workflow; step: WorkflowStep }) {
  const i = wf.steps.indexOf(step)
  return (
    <aside className="card panel" aria-live="polite" aria-label={`Chi tiết bước ${i + 1}`}>
      <div className="eyebrow">Bước {i + 1}/{wf.steps.length}{step.approver ? ' · có mốc duyệt' : ''}</div>
      <h2>{step.title}</h2>
      <p>{step.purpose}</p>
      <dl className="kv">
        <div><dt>Người làm</dt><dd><RoleChip id={step.responsibleRole} /></dd></div>
        {step.collaborators.length > 0 && <div><dt>Phối hợp</dt><dd>{step.collaborators.map((c) => <RoleChip key={c} id={c} />)}</dd></div>}
        <div><dt>Người duyệt</dt><dd>{step.approver ? <RoleChip id={step.approver} /> : <span className="muted">Không có mốc duyệt riêng ở bước này</span>}</dd></div>
        <div><dt>Đầu vào</dt><dd><ul>{step.inputs.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
        <div><dt>Đầu ra</dt><dd><ul>{step.outputs.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
        <div><dt>Checklist</dt><dd><ul>{step.checklist.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
        <div><dt>Rủi ro thường gặp</dt><dd><ul>{step.commonRisks.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
        {step.reworkPath && <div><dt>Khi phải làm lại</dt><dd>{step.reworkPath}</dd></div>}
        <div><dt>Sản phẩm mẫu ở bước này</dt><dd><SimBadge /> <span style={{ display: 'block', marginTop: 4 }}>{step.sampleState}</span></dd></div>
        {step.linkedLessons.length > 0 && <div><dt>Bài liên quan</dt><dd>{step.linkedLessons.map((l) => <Link key={l} className="chip" to={`/bai/${l}`}>{lessonById.get(l)!.title}</Link>)}</dd></div>}
        {step.linkedTemplates.length > 0 && <div><dt>Mẫu biểu</dt><dd>{step.linkedTemplates.map((t) => { const tp = templateById.get(t)!; return <Link key={t} className="chip" to={tp.toolPath}>{tp.title}</Link> })}</dd></div>}
        {step.refs.length > 0 && <div><dt>Nguồn tham chiếu</dt><dd>{step.refs.map((r) => <Link key={r.sourceId} className="chip" to={`/so-tay/nguon#${r.sourceId}`}>{sourceById.get(r.sourceId)!.organization} · chưa đối chiếu</Link>)}</dd></div>}
      </dl>
    </aside>
  )
}

export function NewsroomPage() {
  useDocumentTitle('Tòa soạn')
  const [params, setParams] = useSearchParams()
  const flowId = params.get('flow') ?? WORKFLOWS[0].id
  const wf = WORKFLOWS.find((w) => w.id === flowId) ?? WORKFLOWS[0]
  const [stepId, setStepId] = useState(wf.steps[0].id)
  const narrow = useMemo(() => typeof matchMedia !== 'undefined' && matchMedia('(max-width: 760px)').matches, [])
  const [view, setView] = useState<'map' | 'list'>(narrow ? 'list' : 'map')
  useEffect(() => { setStepId(wf.steps[0].id) }, [wf])
  const step = wf.steps.find((s) => s.id === stepId) ?? wf.steps[0]
  const groups = useMemo(() => [...new Set(ROLES.map((r) => r.group))], [])

  return (
    <div className="content">
      <div className="page-head">
        <div className="eyebrow">Tòa soạn mô phỏng</div>
        <h1>Ai làm gì, bàn giao gì, ai duyệt</h1>
        <p className="lede">Bốn luồng công việc minh họa. Bấm một bước để xem người làm, người phối hợp, đầu vào – đầu ra, checklist, rủi ro và bài học liên quan.</p>
      </div>
      <Notice kind="info"><p>Đây là <b>mô hình học tập tổng quát</b>, không phải sơ đồ nội bộ của VTV, một đài hay một tờ báo cụ thể, và các mốc duyệt không phải quy trình bắt buộc cho toàn ngành. Tên phòng ban, chức danh và cấp duyệt khác nhau theo cơ quan; một người có thể kiêm nhiều vai.</p></Notice>

      <div className="tabs" role="group" aria-label="Chọn luồng công việc" style={{ marginTop: 20 }}>
        {WORKFLOWS.map((w) => <button key={w.id} className="tab" aria-selected={w.id === wf.id} onClick={() => setParams({ flow: w.id })}>{w.title}</button>)}
      </div>

      <div className="spread" style={{ marginBottom: 12 }}>
        <div>
          <p style={{ margin: 0 }}>{wf.summary}</p>
          <p className="small muted" style={{ margin: 0 }}>Sản phẩm theo dõi: {wf.sampleProduct}. {wf.distinctNote}</p>
        </div>
        <div className="seg" role="group" aria-label="Kiểu hiển thị">
          <button aria-pressed={view === 'map'} onClick={() => setView('map')}><Icon name="map" size={16} /> Sơ đồ</button>
          <button aria-pressed={view === 'list'} onClick={() => setView('list')}><Icon name="list" size={16} /> Danh sách</button>
        </div>
      </div>

      <div className="flow-wrap">
        <div style={{ minWidth: 0 }}>
          {view === 'map' ? (
            <div className="flow" role="group" aria-label={`Sơ đồ ${wf.title}`}>
              {wf.steps.map((s, i) => (
                <div key={s.id} style={{ display: 'flex' }}>
                  <button className="flow-node" aria-pressed={s.id === step.id} onClick={() => setStepId(s.id)}>
                    {s.approver && <span className="gate">Duyệt</span>}
                    <span className="n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="t">{s.title}</span>
                    <span className="r">{roleById.get(s.responsibleRole)!.name}</span>
                  </button>
                  {i < wf.steps.length - 1 && <span className="flow-arrow" aria-hidden="true"><Icon name="arrowRight" size={18} /></span>}
                </div>
              ))}
            </div>
          ) : (
            <ol className="flow-list" aria-label={`Các bước ${wf.title}`}>
              {wf.steps.map((s, i) => (
                <li key={s.id}>
                  <button aria-pressed={s.id === step.id} onClick={() => setStepId(s.id)}>
                    <span className="module-code">{String(i + 1).padStart(2, '0')}</span>
                    <span><b>{s.title}</b>{s.approver && <span className="badge badge-review" style={{ marginLeft: 8 }}>Duyệt</span>}<br /><span className="small muted">{roleById.get(s.responsibleRole)!.name} — {s.purpose}</span></span>
                  </button>
                </li>
              ))}
            </ol>
          )}
          <p className="small muted">Mũi tên chỉ thứ tự thông thường. Nhãn “Duyệt” đánh dấu bước có người duyệt riêng; xem “Khi phải làm lại” trong bảng chi tiết để biết luồng trả ngược.</p>
        </div>
        <StepPanel wf={wf} step={step} />
      </div>

      <section className="section" aria-labelledby="h-roles">
        <h2 id="h-roles">Vai trò theo nhóm chức năng</h2>
        <p className="muted">Không mặc định mọi đơn vị có phòng độc lập cho từng nhóm.</p>
        {groups.map((g) => (
          <div key={g} style={{ marginBottom: 16 }}>
            <h3 className="small muted" style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>{g}</h3>
            <div className="grid grid-3">
              {ROLES.filter((r) => r.group === g).map((r) => (
                <Link key={r.id} to={`/toa-soan/vai-tro/${r.id}`} className="card card-link card-tight">
                  <b>{r.name}</b><br /><span className="small muted">{r.purpose}</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}

export function RolePage() {
  const { roleId = '' } = useParams()
  const r = roleById.get(roleId)
  useDocumentTitle(r?.name ?? 'Không tìm thấy')
  const bookmarked = useData((d) => d.bookmarks.some((b) => b.kind === 'role' && b.refId === roleId))
  if (!r) return <NotFound />
  const steps = WORKFLOWS.flatMap((w) => w.steps.filter((s) => s.responsibleRole === r.id || s.collaborators.includes(r.id) || s.approver === r.id).map((s) => ({ w, s })))
  return (
    <div className="content reading">
      <nav className="small" aria-label="Breadcrumb"><Link to="/toa-soan">Tòa soạn</Link> / Vai trò</nav>
      <div className="page-head" style={{ marginTop: 10 }}>
        <div className="eyebrow">{r.group}</div>
        <h1>{r.name}</h1>
        <p className="lede">{r.purpose}</p>
        <p className="small muted">Tham chiếu tiếng Anh gần đúng: {r.en}</p>
        <button className="btn btn-sm" aria-pressed={bookmarked} onClick={() => actions.toggleBookmark('role', r.id)}><Icon name={bookmarked ? 'bookmarkFill' : 'bookmark'} /> {bookmarked ? 'Đã lưu' : 'Lưu vai trò'}</button>
      </div>
      <dl className="kv card">
        <div><dt>Trách nhiệm chính</dt><dd><ul>{r.responsibilities.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
        <div><dt>Đầu vào</dt><dd><ul>{r.inputs.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
        <div><dt>Đầu ra</dt><dd><ul>{r.outputs.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
        <div><dt>Thường phối hợp với</dt><dd>{r.worksWith.map((x) => <RoleChip key={x} id={x} />)}</dd></div>
        {r.notes && <div><dt>Lưu ý</dt><dd>{r.notes}</dd></div>}
        <div><dt>Bài học liên quan</dt><dd>{r.linkedLessons.map((l) => <Link key={l} className="chip" to={`/bai/${l}`}>{lessonById.get(l)!.title}</Link>)}</dd></div>
        {r.refs.length > 0 && <div><dt>Nguồn tham chiếu</dt><dd>{r.refs.map((x) => <Link key={x.sourceId} className="chip" to={`/so-tay/nguon#${x.sourceId}`}>{sourceById.get(x.sourceId)!.organization}: {x.supports} (chưa đối chiếu)</Link>)}</dd></div>}
      </dl>
      <section className="section">
        <h2>Xuất hiện trong các luồng</h2>
        <ul>
          {steps.map(({ w, s }) => (
            <li key={w.id + s.id}>
              <Link to={`/toa-soan?flow=${w.id}`}>{w.title}</Link> → <b>{s.title}</b> — {s.responsibleRole === r.id ? 'người làm' : s.approver === r.id ? 'người duyệt' : 'phối hợp'}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
