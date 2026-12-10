import { useState } from 'react'
import { RowList } from '../../components/RowList'
import { Icon } from '../../components/icons'
import { SelectField, TextField } from '../../components/ui'
import type { RundownFlex, RundownItem, RundownStatus } from '../../lib/schema'
import { compareToTarget, formatClock, formatDuration, parseClock, parseDuration, sumDurations, timeline } from '../../lib/timing'
import { uid } from '../../lib/text'
import { download, rundownCsv, slugify } from '../../lib/exporters'
import { ToolPage } from './common'

const TYPES = ['Lời dẫn', 'Tin', 'Phóng sự', 'Phỏng vấn trường quay', 'Điểm cầu trực tiếp', 'Đồ họa', 'Quảng cáo', 'Thời tiết', 'Khác']
const STATUS: { value: RundownStatus; label: string }[] = [{ value: 'chua-san-sang', label: 'Chưa sẵn sàng' }, { value: 'san-sang', label: 'Sẵn sàng' }, { value: 'da-phat', label: 'Đã phát' }]
const FLEX: { value: RundownFlex; label: string }[] = [{ value: 'co-dinh', label: 'Cố định' }, { value: 'co-gian', label: 'Co giãn' }, { value: 'cat-duoc', label: 'Có thể cắt' }]
const durErr = (v: string, required: boolean) => {
  const p = parseDuration(v)
  if (p.ok) return null
  if (p.reason === 'empty') return required ? 'Thiếu thời lượng' : null
  return 'Sai định dạng (m:ss)'
}
const newItem = (): RundownItem => ({ id: uid('rd'), slug: '', type: 'Tin', plannedText: '', actualText: '', owner: '', cue: '', status: 'chua-san-sang', flex: 'co-gian' })

export function RundownTool() {
  const [dragId, setDragId] = useState<string | null>(null)
  return (
    <ToolPage title="Rundown editor" lessonId="L10" intro="Tự cộng thời lượng, so với khung giờ, tính giờ bắt đầu (front-time) và back-time. Mục thiếu hoặc sai thời lượng được báo rõ, không bị tính là 0.">
      {(p, update) => {
        const rd = p.rundown
        const setItems = (items: RundownItem[]) => update((x) => { x.rundown.items = items })
        const patchItem = (i: number, patch: Partial<RundownItem>) => update((x) => { Object.assign(x.rundown.items[i], patch) })
        const move = (from: number, to: number) => {
          if (to < 0 || to >= rd.items.length) return
          const next = rd.items.slice()
          const [it] = next.splice(from, 1)
          next.splice(to, 0, it)
          setItems(next)
          requestAnimationFrame(() => document.getElementById(`rdmv-${it.id}-${to > from ? 'd' : 'u'}`)?.focus())
        }
        const planned = sumDurations(rd.items.map((i) => i.plannedText))
        const actualItems = rd.items.filter((i) => i.actualText.trim())
        const actual = sumDurations(actualItems.map((i) => i.actualText))
        // Thời lượng hiệu lực: thực tế nếu có, không thì dự kiến
        const eff = rd.items.map((i) => { const a = parseDuration(i.actualText); if (a.ok) return a.seconds; const pl = parseDuration(i.plannedText); return pl.ok ? pl.seconds : null })
        const effTotal = eff.reduce<number>((s, d) => s + (d ?? 0), 0)
        const target = parseDuration(rd.targetText)
        const start = parseClock(rd.startClock)
        const tl = target.ok && start !== null ? timeline(start, target.seconds, eff) : null
        const bal = target.ok ? compareToTarget(effTotal, target.seconds) : null
        const problems = planned.missing.length + planned.invalid.length
        const flexibleSec = rd.items.reduce((s, it, i) => s + (it.flex !== 'co-dinh' && eff[i] ? eff[i]! : 0), 0)

        return (
          <div className="stack">
            <div className="erow-fields" style={{ maxWidth: 820 }}>
              <TextField label="Tên chương trình" value={rd.title} onChange={(v) => update((x) => { x.rundown.title = v })} />
              <TextField label="Khung thời lượng" value={rd.targetText} onChange={(v) => update((x) => { x.rundown.targetText = v })} error={target.ok ? null : 'Nhập m:ss hoặc h:mm:ss, ví dụ 15:00'} />
              <TextField label="Giờ bắt đầu" value={rd.startClock} onChange={(v) => update((x) => { x.rundown.startClock = v })} error={start === null ? 'Dạng HH:MM:SS, ví dụ 19:00:00' : null} />
            </div>

            {/* Bảng desktop: cuộn ngang trong vùng bảng */}
            <div className="table-wrap rd-desktop">
              <table className="tbl rd-table">
                <caption className="sr-only">Rundown {rd.title}. Dùng nút lên/xuống để đổi thứ tự bằng bàn phím.</caption>
                <thead>
                  <tr><th>#</th><th>Slug</th><th>Loại</th><th>Dự kiến</th><th>Thực tế</th><th>Bắt đầu</th><th>Back-time</th><th>Phụ trách</th><th>Cue</th><th>Trạng thái</th><th>Co giãn</th><th><span className="sr-only">Thao tác</span></th></tr>
                </thead>
                <tbody>
                  {rd.items.map((it, i) => {
                    const pe = durErr(it.plannedText, true)
                    const ae = durErr(it.actualText, false)
                    const late = tl && tl.front[i] !== null && tl.back[i] !== null && tl.front[i]! > tl.back[i]!
                    return (
                      <tr key={it.id} onDragOver={(e) => e.preventDefault()} onDrop={() => { const from = rd.items.findIndex((x) => x.id === dragId); if (from >= 0) move(from, i); setDragId(null) }}>
                        <td className="num drag-handle" draggable onDragStart={(e) => { setDragId(it.id); e.dataTransfer.setData('text/plain', it.id) }} title="Kéo để sắp xếp">⋮⋮ {i + 1}</td>
                        <td><input className="input" aria-label={`Slug mục ${i + 1}`} value={it.slug} onChange={(e) => patchItem(i, { slug: e.target.value })} /></td>
                        <td><select className="select" aria-label={`Loại mục ${i + 1}`} value={TYPES.includes(it.type) ? it.type : 'Khác'} onChange={(e) => patchItem(i, { type: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></td>
                        <td><input className="input tc" style={{ width: 80 }} aria-label={`Thời lượng dự kiến mục ${i + 1}`} aria-invalid={!!pe} title={pe ?? undefined} placeholder="1:30" value={it.plannedText} onChange={(e) => patchItem(i, { plannedText: e.target.value })} />{pe && <div className="field-error">{pe}</div>}</td>
                        <td><input className="input tc" style={{ width: 80 }} aria-label={`Thời lượng thực tế mục ${i + 1}`} aria-invalid={!!ae} value={it.actualText} onChange={(e) => patchItem(i, { actualText: e.target.value })} />{ae && <div className="field-error">{ae}</div>}</td>
                        <td className="num">{tl?.front[i] != null ? formatClock(tl.front[i]!) : '—'}</td>
                        <td className={`num ${late ? 'state-over' : ''}`}>{tl?.back[i] != null ? formatClock(tl.back[i]!) : '—'}{late && <span className="sr-only"> (đang trễ)</span>}</td>
                        <td><input className="input" style={{ width: 110 }} aria-label={`Phụ trách mục ${i + 1}`} value={it.owner} onChange={(e) => patchItem(i, { owner: e.target.value })} /></td>
                        <td><input className="input" aria-label={`Cue mục ${i + 1}`} value={it.cue} onChange={(e) => patchItem(i, { cue: e.target.value })} /></td>
                        <td><select className="select" aria-label={`Trạng thái mục ${i + 1}`} value={it.status} onChange={(e) => patchItem(i, { status: e.target.value as RundownStatus })}>{STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></td>
                        <td><select className="select" aria-label={`Co giãn mục ${i + 1}`} value={it.flex} onChange={(e) => patchItem(i, { flex: e.target.value as RundownFlex })}>{FLEX.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <button id={`rdmv-${it.id}-u`} className="icon-btn" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Chuyển mục ${i + 1} lên`}><Icon name="up" /></button>
                          <button id={`rdmv-${it.id}-d`} className="icon-btn" disabled={i === rd.items.length - 1} onClick={() => move(i, i + 1)} aria-label={`Chuyển mục ${i + 1} xuống`}><Icon name="down" /></button>
                          <button className="icon-btn" onClick={() => { if (!it.slug || confirm(`Xóa mục “${it.slug}”?`)) setItems(rd.items.filter((x) => x.id !== it.id)) }} aria-label={`Xóa mục ${i + 1}`}><Icon name="trash" /></button>
                        </td>
                      </tr>
                    )
                  })}
                  {rd.items.length === 0 && <tr><td colSpan={12} className="muted" style={{ textAlign: 'center', padding: 24 }}>Chưa có mục nào. Thêm mục đầu tiên bên dưới.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="rd-desktop"><button className="btn" onClick={() => setItems([...rd.items, newItem()])}><Icon name="plus" /> Thêm mục</button></div>

            {/* Mobile: thẻ xếp chồng */}
            <div className="rd-cards">
              <RowList<RundownItem>
                items={rd.items}
                label="Rundown"
                addLabel="Thêm mục"
                itemLabel={(it, i) => `${i + 1}. ${it.slug || it.type}`}
                newItem={newItem}
                onChange={setItems}
                confirmDelete={(it) => !it.slug || confirm(`Xóa mục “${it.slug}”?`)}
                renderRow={(it, i, patch) => (
                  <div className="erow-fields">
                    <TextField label="Slug" value={it.slug} onChange={(v) => patch({ slug: v })} />
                    <SelectField label="Loại" value={TYPES.includes(it.type) ? it.type : 'Khác'} onChange={(v) => patch({ type: v })} options={TYPES.map((t) => ({ value: t, label: t }))} />
                    <TextField label="Dự kiến" value={it.plannedText} onChange={(v) => patch({ plannedText: v })} error={durErr(it.plannedText, true)} placeholder="1:30" />
                    <TextField label="Thực tế" value={it.actualText} onChange={(v) => patch({ actualText: v })} error={durErr(it.actualText, false)} />
                    <TextField label="Phụ trách" value={it.owner} onChange={(v) => patch({ owner: v })} />
                    <TextField label="Cue" value={it.cue} onChange={(v) => patch({ cue: v })} />
                    <SelectField label="Trạng thái" value={it.status} onChange={(v) => patch({ status: v })} options={STATUS} />
                    <SelectField label="Co giãn" value={it.flex} onChange={(v) => patch({ flex: v })} options={FLEX} />
                    {tl && <p className="small muted wide" style={{ margin: 0 }}>Bắt đầu {tl.front[i] != null ? formatClock(tl.front[i]!) : '—'} · back-time {tl.back[i] != null ? formatClock(tl.back[i]!) : '—'}</p>}
                  </div>
                )}
              />
            </div>

            <div className="totals" role="status" aria-live="polite">
              <span>Dự kiến <span className="big tc">{formatDuration(planned.total)}</span></span>
              {actualItems.length > 0 && <span>Thực tế ({actualItems.length} mục) <b className="tc">{formatDuration(actual.total)}</b></span>}
              {bal ? (
                <span className={`state-${bal.state}`} style={{ fontWeight: 700 }}>
                  {bal.state === 'on' ? 'Đúng khung (±5 giây)' : bal.state === 'over' ? `Vượt ${formatDuration(bal.delta)} so với ${rd.targetText}` : `Thiếu ${formatDuration(-bal.delta)} so với ${rd.targetText}`}
                </span>
              ) : <span className="state-over">Khung thời lượng chưa hợp lệ</span>}
              {problems > 0 && <span className="state-under">{problems} mục thiếu/sai thời lượng — tổng chưa đầy đủ</span>}
              <span className="small muted">Khung so sánh dùng thời lượng thực tế khi có, nếu không thì dự kiến.</span>
              {bal?.state === 'over' && <span className="small muted">Có {formatDuration(flexibleSec)} ở mục co giãn/có thể cắt.</span>}
              <button className="btn btn-sm" style={{ marginLeft: 'auto' }} onClick={() => download(`rundown-${slugify(rd.title)}.csv`, rundownCsv(p), 'text/csv;charset=utf-8')}><Icon name="download" /> Xuất CSV</button>
            </div>
          </div>
        )
      }}
    </ToolPage>
  )
}
