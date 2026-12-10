import { useState } from 'react'
import { Link } from 'react-router-dom'
import { lessonById } from '../../content'
import { REVIEW_CHECKS } from '../../lib/reviewChecks'
import { actions } from '../../lib/actions'
import { download, projectJson, projectMarkdown, slugify } from '../../lib/exporters'
import { formatDateTime } from '../../lib/text'
import { Icon } from '../../components/icons'
import { ConfirmDialog, Notice, PromptDialog, useToast } from '../../components/ui'
import { capstoneSteps } from './capstoneSteps'
import { ToolPage } from './common'

export function CapstonePage() {
  const toast = useToast()
  const [snapOpen, setSnapOpen] = useState(false)
  const [restoring, setRestoring] = useState<string | null>(null)
  const [preview, setPreview] = useState(false)
  return (
    <ToolPage title="Capstone: hồ sơ sản xuất phóng sự 3 phút" intro="Bảy phần học dần, dùng chung dữ liệu với các công cụ. Đầu ra là một hồ sơ: pitch, bảng dữ kiện, kế hoạch phỏng vấn, shot list, kịch bản hai cột, lịch sản xuất và checklist duyệt.">
      {(p, update) => {
        const steps = capstoneSteps(p)
        const done = steps.filter((s) => s.done).length
        const groups = [...new Set(REVIEW_CHECKS.map((c) => c.group))]
        return (
          <div className="stack" style={{ maxWidth: 980 }}>
            <Notice kind="info"><p>Hoàn thành hồ sơ cho thấy bạn đã lập được kế hoạch sản xuất — <b>không</b> có nghĩa đã làm được video chuyên nghiệp. “Có nội dung” chỉ đo việc đã điền tối thiểu, không đo chất lượng; hãy tự đánh giá bằng rubric trong từng bài.</p></Notice>

            <section aria-labelledby="h-steps">
              <div className="spread"><h2 id="h-steps">Các bước</h2><span className="small muted">{done}/{steps.length} phần có nội dung</span></div>
              <ol className="stepper">
                {steps.map((s, i) => (
                  <li key={s.id} className={s.done ? 'done' : ''}>
                    <span className="num" aria-hidden="true">{s.done ? <Icon name="check" size={16} /> : i + 1}</span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <b>{s.title}</b> <span className="sr-only">{s.done ? '(có nội dung)' : '(chưa đủ)'}</span><br />
                      <span className="small muted">{s.detail} · học trước: <Link to={`/bai/${s.lesson}`}>{lessonById.get(s.lesson)!.title}</Link></span>
                    </span>
                    {s.id !== 'review' && <Link className="btn btn-sm" to={s.path}>Mở</Link>}
                  </li>
                ))}
              </ol>
            </section>

            <section id="duyet" className="card" aria-labelledby="h-review">
              <h2 id="h-review">Checklist duyệt nội dung và kỹ thuật</h2>
              <p className="small muted">Đánh giá hồ sơ (hoặc bản dựng tưởng tượng) theo từng mục. Ghi lý do và vị trí khi “Chưa đạt”.</p>
              {groups.map((g) => (
                <fieldset key={g} style={{ border: 0, padding: 0, margin: '0 0 16px' }}>
                  <legend className="col-label" style={{ marginBottom: 8 }}>{g}</legend>
                  <div className="stack" style={{ gap: 10 }}>
                    {REVIEW_CHECKS.filter((c) => c.group === g).map((c) => {
                      const r = p.review[c.id] ?? { ok: null, note: '' }
                      const set = (patch: Partial<typeof r>) => update((x) => { x.review[c.id] = { ...r, ...patch } })
                      return (
                        <div key={c.id} className="erow" style={{ padding: 12 }}>
                          <div className="spread">
                            <span style={{ flex: '1 1 280px' }}>{c.label}</span>
                            <div className="seg" role="group" aria-label={c.label}>
                              <button aria-pressed={r.ok === true} onClick={() => set({ ok: r.ok === true ? null : true })}>Đạt</button>
                              <button aria-pressed={r.ok === false} onClick={() => set({ ok: r.ok === false ? null : false })}>Chưa đạt</button>
                            </div>
                          </div>
                          {r.ok === false && (
                            <div className="field">
                              <label htmlFor={`rv-${c.id}`}>Vấn đề, vị trí và cách sửa</label>
                              <input id={`rv-${c.id}`} className="input" value={r.note} onChange={(e) => set({ note: e.target.value })} placeholder="Ví dụ: 0:45–0:52 hình chợ Y nhưng lời nói chợ X → thay hình" />
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </fieldset>
              ))}
            </section>

            <section className="card" aria-labelledby="h-export">
              <h2 id="h-export">Xuất và phiên bản</h2>
              <div className="row">
                <button className="btn btn-primary" onClick={() => download(`ho-so-${slugify(p.title)}.md`, projectMarkdown(p), 'text/markdown;charset=utf-8')}><Icon name="download" /> Xuất hồ sơ Markdown</button>
                <button className="btn" onClick={() => download(`sansan-ho-so-${slugify(p.title)}.json`, projectJson(p), 'application/json')}><Icon name="download" /> Xuất JSON (để nhập lại)</button>
                <button className="btn" onClick={() => setPreview((v) => !v)} aria-expanded={preview}>{preview ? 'Ẩn xem trước' : 'Xem trước Markdown'}</button>
                <button className="btn" onClick={() => setSnapOpen(true)}><Icon name="history" /> Lưu phiên bản</button>
              </div>
              <p className="small muted">Chưa hỗ trợ xuất PDF. Bạn có thể mở tệp Markdown bằng trình soạn thảo bất kỳ.</p>
              {preview && <pre style={{ whiteSpace: 'pre-wrap', maxHeight: 420, overflow: 'auto', background: 'var(--surface-2)', padding: 16, borderRadius: 12, fontSize: '0.85rem' }}>{projectMarkdown(p)}</pre>}
              <h3 style={{ marginTop: 16 }}>Lịch sử phiên bản ({p.snapshots.length}/20)</h3>
              {p.snapshots.length === 0 ? (
                <p className="small muted">Chưa lưu phiên bản nào. Lưu phiên bản trước khi sửa lớn để có thể quay lại.</p>
              ) : (
                <ul className="ref-list">
                  {p.snapshots.map((s) => (
                    <li key={s.id} className="ref-item spread">
                      <span><b>{s.label}</b><br /><span className="small muted">{formatDateTime(s.at)}</span></span>
                      <button className="btn btn-sm" onClick={() => setRestoring(s.id)}>Khôi phục</button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <PromptDialog open={snapOpen} title="Lưu phiên bản" label="Nhãn phiên bản" initial={`Bản ${new Date().toLocaleString('vi-VN')}`} onCancel={() => setSnapOpen(false)} onSubmit={(v) => { actions.snapshotProject(p.id, v); setSnapOpen(false); toast('Đã lưu phiên bản.') }} />
            <ConfirmDialog open={!!restoring} title="Khôi phục phiên bản?" confirmLabel="Khôi phục" onCancel={() => setRestoring(null)} onConfirm={() => { actions.restoreSnapshot(p.id, restoring!); setRestoring(null); toast('Đã khôi phục phiên bản.') }}>
              <p>Nội dung hiện tại của hồ sơ sẽ được thay bằng phiên bản đã chọn. Nếu muốn giữ bản hiện tại, hãy hủy và “Lưu phiên bản” trước.</p>
            </ConfirmDialog>
          </div>
        )
      }}
    </ToolPage>
  )
}
