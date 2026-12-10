import { RowList } from '../../components/RowList'
import { Notice, SelectField, TextField } from '../../components/ui'
import type { BudgetLine, Risk, Task } from '../../lib/schema'
import { budgetTotals, checkPlan, criticalPath, taskDays } from '../../lib/plan'
import { formatVnd, parseMoney, uid } from '../../lib/text'
import { ToolPage } from './common'

const LV = [{ value: 'thap', label: 'Thấp' }, { value: 'vua', label: 'Vừa' }, { value: 'cao', label: 'Cao' }] as const
const ST = [{ value: 'chua', label: 'Chưa làm' }, { value: 'dang', label: 'Đang làm' }, { value: 'xong', label: 'Xong' }] as const

export function PlanTool() {
  return (
    <ToolPage title="Kế hoạch sản xuất" lessonId="L09" intro="Lập lịch ngược từ ngày phát, ghi phụ thuộc, rủi ro và ngân sách minh họa (VND). Quyết định sản xuất (điều kiện) tách khỏi quyết định biên tập (nội dung).">
      {(p, update) => {
        const plan = p.plan
        const issues = checkPlan(plan)
        const cp = criticalPath(plan.tasks)
        const bt = budgetTotals(plan.budget, plan.contingencyPct)
        return (
          <div className="stack" style={{ maxWidth: 980 }}>
            <section className="card">
              <h2 style={{ fontSize: '1.15rem' }}>Lịch và phụ thuộc</h2>
              <div style={{ maxWidth: 260, marginBottom: 16 }}>
                <TextField label="Ngày phát / xuất bản" type="date" value={plan.airDate} onChange={(v) => update((x) => { x.plan.airDate = v })} />
              </div>
              <RowList<Task>
                items={plan.tasks}
                label="Công việc"
                addLabel="Thêm việc"
                itemLabel={(t, i) => t.name || `Việc ${i + 1}`}
                newItem={() => ({ id: uid('t'), name: '', owner: '', start: '', end: '', dependsOn: [], status: 'chua' })}
                onChange={(tasks) => update((x) => {
                  const ids = new Set(tasks.map((t) => t.id))
                  x.plan.tasks = tasks.map((t) => ({ ...t, dependsOn: t.dependsOn.filter((d) => ids.has(d)) }))
                })}
                renderRow={(t, _i, patch) => {
                  const mine = issues.filter((x) => x.taskId === t.id)
                  const days = taskDays(t)
                  return (
                    <div className="erow-fields">
                      <div className="wide"><TextField label="Tên việc" value={t.name} onChange={(v) => patch({ name: v })} /></div>
                      <TextField label="Người phụ trách" value={t.owner} onChange={(v) => patch({ owner: v })} />
                      <TextField label="Bắt đầu" type="date" value={t.start} onChange={(v) => patch({ start: v })} />
                      <TextField label="Kết thúc" type="date" value={t.end} onChange={(v) => patch({ end: v })} hint={days ? `${days} ngày` : undefined} />
                      <SelectField label="Trạng thái" value={t.status} onChange={(v) => patch({ status: v })} options={[...ST]} />
                      {plan.tasks.length > 1 && (
                        <fieldset className="wide" style={{ border: 0, padding: 0, margin: 0 }}>
                          <legend className="field-label">Phải xong trước (phụ thuộc)</legend>
                          <div className="row">
                            {plan.tasks.filter((o) => o.id !== t.id).map((o) => (
                              <label key={o.id} className="check" style={{ paddingRight: 12 }}>
                                <input type="checkbox" checked={t.dependsOn.includes(o.id)} onChange={(e) => patch({ dependsOn: e.target.checked ? [...t.dependsOn, o.id] : t.dependsOn.filter((d) => d !== o.id) })} />
                                <span className="small">{o.name || '(chưa đặt tên)'}</span>
                              </label>
                            ))}
                          </div>
                        </fieldset>
                      )}
                      {mine.length > 0 && <div className="wide"><Notice kind="review">{mine.map((m) => <p key={m.message}>{m.message}</p>)}</Notice></div>}
                    </div>
                  )
                }}
              />
              <div style={{ marginTop: 16 }} role="status">
                {issues.filter((i) => !i.taskId).map((i) => <Notice key={i.message} kind="danger">{i.message}</Notice>)}
                {cp && cp.ids.length > 0 ? (
                  <p><b>Đường găng ({cp.days} ngày):</b> {cp.ids.map((id) => plan.tasks.find((t) => t.id === id)?.name || '?').join(' → ')}. Chậm bất kỳ việc nào trên chuỗi này sẽ làm chậm ngày hoàn thành — cân nhắc vùng đệm trước khâu duyệt.</p>
                ) : (
                  <p className="small muted">Nhập ngày bắt đầu/kết thúc và phụ thuộc để tính đường găng.</p>
                )}
              </div>
            </section>

            <section className="card">
              <h2 style={{ fontSize: '1.15rem' }}>Sổ rủi ro</h2>
              <RowList<Risk>
                items={plan.risks}
                label="Rủi ro"
                addLabel="Thêm rủi ro"
                itemLabel={(r, i) => r.description || `Rủi ro ${i + 1}`}
                newItem={() => ({ id: uid('k'), description: '', likelihood: 'vua', impact: 'vua', mitigation: '', owner: '' })}
                onChange={(risks) => update((x) => { x.plan.risks = risks })}
                renderRow={(r, _i, patch) => (
                  <div className="erow-fields">
                    <div className="wide"><TextField label="Mô tả rủi ro" value={r.description} onChange={(v) => patch({ description: v })} /></div>
                    <SelectField label="Xác suất" value={r.likelihood} onChange={(v) => patch({ likelihood: v })} options={[...LV]} />
                    <SelectField label="Tác động" value={r.impact} onChange={(v) => patch({ impact: v })} options={[...LV]} />
                    <TextField label="Người theo dõi" value={r.owner} onChange={(v) => patch({ owner: v })} />
                    <div className="wide"><TextField label="Phòng ngừa / xử lý" value={r.mitigation} onChange={(v) => patch({ mitigation: v })} multiline rows={2} /></div>
                    {r.impact === 'cao' && !r.mitigation.trim() && <div className="wide"><Notice kind="review">Rủi ro tác động cao cần phương án, kể cả khi xác suất thấp.</Notice></div>}
                  </div>
                )}
              />
            </section>

            <section className="card">
              <h2 style={{ fontSize: '1.15rem' }}>Ngân sách minh họa (VND)</h2>
              <p className="small muted">Chỉ để luyện tập. Số tiền không phải định mức thực tế của bất kỳ đơn vị nào.</p>
              <RowList<BudgetLine>
                items={plan.budget}
                label="Khoản ngân sách"
                addLabel="Thêm khoản"
                itemLabel={(b, i) => b.item || `Khoản ${i + 1}`}
                newItem={() => ({ id: uid('b'), item: '', qty: '1', unitCost: '', note: '' })}
                onChange={(budget) => update((x) => { x.plan.budget = budget })}
                renderRow={(b, _i, patch) => {
                  const q = Number(b.qty.replace(',', '.'))
                  const u = parseMoney(b.unitCost)
                  return (
                    <div className="erow-fields">
                      <TextField label="Khoản mục" value={b.item} onChange={(v) => patch({ item: v })} />
                      <TextField label="Số lượng" value={b.qty} onChange={(v) => patch({ qty: v })} inputMode="decimal" error={b.qty.trim() === '' || !Number.isFinite(q) || q < 0 ? 'Nhập số ≥ 0' : null} />
                      <TextField label="Đơn giá (VND)" value={b.unitCost} onChange={(v) => patch({ unitCost: v })} inputMode="numeric" placeholder="1.500.000" error={b.unitCost.trim() && u === null ? 'Chỉ nhập số, có thể dùng dấu chấm phân cách' : null} hint={u !== null && Number.isFinite(q) ? `Thành tiền: ${formatVnd(q * u)}` : undefined} />
                      <TextField label="Ghi chú" value={b.note} onChange={(v) => patch({ note: v })} />
                    </div>
                  )
                }}
              />
              <div className="erow-fields" style={{ marginTop: 16, maxWidth: 520 }}>
                <TextField label="Dự phòng (%)" value={plan.contingencyPct} onChange={(v) => update((x) => { x.plan.contingencyPct = v })} inputMode="decimal" error={bt.pctOk ? null : 'Từ 0 đến 100'} />
              </div>
              <div className="totals" role="status">
                <span>Cộng: <b className="tc">{formatVnd(bt.subtotal)}</b></span>
                <span>Dự phòng: <b className="tc">{formatVnd(bt.contingency)}</b></span>
                <span>Tổng: <span className="big tc">{formatVnd(bt.total)}</span></span>
                {bt.invalid.length > 0 && <span className="state-under">{bt.invalid.length} khoản thiếu/sai số — chưa được cộng</span>}
              </div>
            </section>
          </div>
        )
      }}
    </ToolPage>
  )
}
