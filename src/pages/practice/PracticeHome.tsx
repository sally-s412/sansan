import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { SCENARIOS } from '../../content/scenarios'
import { TEMPLATES } from '../../content/catalog'
import { actions, useActiveProject } from '../../lib/actions'
import { useData } from '../../lib/store'
import { parseProject } from '../../lib/schema'
import { download, projectJson, slugify } from '../../lib/exporters'
import { formatDateTime } from '../../lib/text'
import { ConfirmDialog, Notice, PromptDialog, SimBadge, useDocumentTitle, useToast } from '../../components/ui'
import { Icon } from '../../components/icons'
import { capstoneSteps } from './capstoneSteps'

export function PracticeHome() {
  useDocumentTitle('Thực hành')
  const projects = useData((d) => d.projects)
  const runs = useData((d) => d.scenarioRuns)
  const active = useActiveProject()
  const toast = useToast()
  const [renaming, setRenaming] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [importErr, setImportErr] = useState<string[] | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const onImport = async (f: File | undefined) => {
    if (!f) return
    setImportErr(null)
    if (f.size > 5 * 1024 * 1024) return setImportErr(['Tệp lớn hơn 5 MB.'])
    const r = parseProject(await f.text())
    if (!r.ok) return setImportErr(r.errors)
    actions.importProject(r.project)
    toast(`Đã nhập hồ sơ “${r.project.title}”.`)
  }

  return (
    <div className="content">
      <div className="page-head">
        <div className="eyebrow">Phòng thực hành</div>
        <h1>Làm ra đầu ra nghề nghiệp</h1>
        <p className="lede">Các công cụ dùng chung một <b>hồ sơ sản xuất</b>. Hoàn thành hồ sơ là capstone: <i>Từ đề tài đến hồ sơ sản xuất phóng sự 3 phút</i>. Mọi thứ tự động lưu trên trình duyệt.</p>
      </div>

      <section aria-labelledby="h-proj">
        <div className="spread">
          <h2 id="h-proj">Hồ sơ của bạn</h2>
          <div className="row">
            <button className="btn btn-primary btn-sm" onClick={() => setCreating(true)}><Icon name="plus" /> Hồ sơ mới</button>
            <button className="btn btn-sm" onClick={() => actions.createSampleProject()}>Tạo hồ sơ mẫu</button>
            <button className="btn btn-sm" onClick={() => fileRef.current?.click()}><Icon name="upload" /> Nhập hồ sơ (.json)</button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { void onImport(e.target.files?.[0]); e.target.value = '' }} />
          </div>
        </div>
        {importErr && <div style={{ margin: '12px 0' }}><Notice kind="danger"><p><b>Không nhập được tệp.</b> Dữ liệu hiện tại không bị thay đổi.</p><ul className="small">{importErr.map((e) => <li key={e}>{e}</li>)}</ul></Notice></div>}
        {projects.length === 0 ? (
          <p className="muted">Chưa có hồ sơ. Tạo hồ sơ trống để bắt đầu, hoặc mở hồ sơ mẫu (dữ kiện giả định) để xem cách điền.</p>
        ) : (
          <div className="grid grid-2" style={{ marginTop: 12 }}>
            {projects.map((p) => {
              const steps = capstoneSteps(p)
              const done = steps.filter((s) => s.done).length
              const isActive = active?.id === p.id
              return (
                <div key={p.id} className="card" style={isActive ? { borderColor: 'var(--accent)', boxShadow: '0 0 0 1px var(--accent)' } : undefined}>
                  <div className="spread">
                    <h3 style={{ margin: 0 }}>{p.title}</h3>
                    {isActive ? <span className="badge badge-progress">Đang mở</span> : <button className="btn btn-sm" onClick={() => actions.setActiveProject(p.id)}>Mở</button>}
                  </div>
                  {p.isSample && <div style={{ marginTop: 6 }}><SimBadge /></div>}
                  <div className="meter" style={{ margin: '12px 0 6px' }} aria-hidden="true"><span style={{ width: `${(done / steps.length) * 100}%` }} /></div>
                  <p className="small muted">{done}/{steps.length} phần có nội dung · sửa {formatDateTime(p.updatedAt)}</p>
                  <div className="row">
                    <button className="btn btn-sm btn-ghost" onClick={() => setRenaming(p.id)}>Đổi tên</button>
                    <button className="btn btn-sm btn-ghost" onClick={() => actions.duplicateProject(p.id)}><Icon name="copy" /> Nhân bản</button>
                    <button className="btn btn-sm btn-ghost" onClick={() => download(`sansan-ho-so-${slugify(p.title)}.json`, projectJson(p), 'application/json')}><Icon name="download" /> Xuất</button>
                    <button className="btn btn-sm btn-ghost btn-danger" onClick={() => setDeleting(p.id)}><Icon name="trash" /> Xóa</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="section" aria-labelledby="h-tools">
        <h2 id="h-tools">Công cụ</h2>
        <div className="grid grid-3">
          {[...TEMPLATES.filter((t) => t.id !== 'tpl-script'), { id: 'cap', title: 'Hồ sơ capstone', description: 'Xem tiến độ 7 phần, checklist duyệt, lịch sử phiên bản, xuất Markdown.', toolPath: '/thuc-hanh/ho-so' }].map((t) => (
            <Link key={t.id} className="card card-link card-tight" to={t.toolPath}>
              <b>{t.id === 'tpl-shotlist' ? 'Shot list & kịch bản hai cột' : t.title}</b>
              <p className="small muted" style={{ margin: '4px 0 0' }}>{t.id === 'tpl-shotlist' ? 'Thêm/xóa/sắp xếp cảnh; hình | tiếng, thời lượng tự cộng.' : t.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="h-sc">
        <h2 id="h-sc">Tình huống mô phỏng</h2>
        <p className="muted">Ra quyết định, xem hệ quả và debrief. Không có một đáp án tuyệt đối cho các vấn đề còn tranh luận nghề nghiệp.</p>
        <div className="grid grid-3">
          {SCENARIOS.map((s) => {
            const mine = runs.filter((r) => r.scenarioId === s.id)
            return (
              <Link key={s.id} className="card card-link" to={`/thuc-hanh/tinh-huong/${s.id}`}>
                <SimBadge />
                <h3 style={{ marginTop: 8 }}>{s.title}</h3>
                <p className="small muted">Vai: {s.role}</p>
                <span className="small">{mine.length ? `Đã chơi ${mine.length} lần (${mine.filter((r) => r.completedAt).length} hoàn thành)` : 'Chưa chơi'}</span>
              </Link>
            )
          })}
        </div>
      </section>

      <PromptDialog open={creating} title="Hồ sơ mới" label="Tên hồ sơ" initial="Phóng sự 3 phút: " onCancel={() => setCreating(false)} onSubmit={(v) => { actions.createProject(v); setCreating(false); toast('Đã tạo hồ sơ.') }} confirmLabel="Tạo" />
      <PromptDialog open={!!renaming} title="Đổi tên hồ sơ" label="Tên mới" initial={projects.find((p) => p.id === renaming)?.title ?? ''} onCancel={() => setRenaming(null)} onSubmit={(v) => { actions.renameProject(renaming!, v); setRenaming(null); toast('Đã đổi tên.') }} />
      <ConfirmDialog open={!!deleting} danger title="Xóa hồ sơ?" confirmLabel="Xóa vĩnh viễn" onCancel={() => setDeleting(null)} onConfirm={() => { actions.deleteProject(deleting!); setDeleting(null); toast('Đã xóa hồ sơ.') }}>
        <p>Hồ sơ “{projects.find((p) => p.id === deleting)?.title}” và mọi phiên bản đã lưu của nó sẽ bị xóa khỏi trình duyệt. Không thể hoàn tác — hãy xuất .json trước nếu muốn giữ.</p>
      </ConfirmDialog>
    </div>
  )
}
