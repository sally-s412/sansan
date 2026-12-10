import { useSearchParams } from 'react-router-dom'
import { RowList } from '../../components/RowList'
import { SelectField, Tabs, TextField } from '../../components/ui'
import type { ScriptKind, ScriptRow, Shot } from '../../lib/schema'
import { compareToTarget, estimateReadSeconds, formatDuration, parseDuration, parseRate, sumDurations } from '../../lib/timing'
import { uid } from '../../lib/text'
import { ToolPage } from './common'

const SIZES = ['Toàn', 'Trung', 'Cận', 'Đặc tả', 'Khác']
const KINDS: { value: ScriptKind; label: string }[] = [
  { value: 'VO', label: 'VO – lời bình' },
  { value: 'SOT', label: 'SOT – phỏng vấn' },
  { value: 'NAT', label: 'NAT – tiếng hiện trường' },
  { value: 'STANDUP', label: 'Standup' },
  { value: 'GFX', label: 'Đồ họa' },
]

const durErr = (v: string) => {
  const p = parseDuration(v)
  return !p.ok && p.reason === 'invalid' ? 'Định dạng m:ss, ví dụ 0:08' : null
}

function BalanceLine({ total, targetText, problems }: { total: number; targetText: string; problems: number }) {
  const t = parseDuration(targetText)
  const bal = t.ok ? compareToTarget(total, t.seconds) : null
  return (
    <div className="totals" role="status" aria-live="polite">
      <span>Tổng <span className="big tc">{formatDuration(total)}</span></span>
      {bal && (
        <span className={`state-${bal.state}`} style={{ fontWeight: 700 }}>
          {bal.state === 'on' ? 'Khớp mục tiêu (±5 giây)' : bal.state === 'over' ? `Vượt ${formatDuration(bal.delta)}` : `Thiếu ${formatDuration(-bal.delta)}`}
        </span>
      )}
      {!t.ok && <span className="state-over">Mục tiêu chưa hợp lệ</span>}
      {problems > 0 && <span className="state-under">{problems} hàng thiếu hoặc sai thời lượng — chưa được tính</span>}
    </div>
  )
}

function ShotList({ shots, onChange }: { shots: Shot[]; onChange: (s: Shot[]) => void }) {
  const sum = sumDurations(shots.map((s) => s.durationText))
  return (
    <div className="stack">
      <p className="muted small">Thứ tự gợi ý trong một chuỗi: toàn → trung → cận → đặc tả. Đánh dấu cảnh “bắt buộc” — thiếu nó thì câu chuyện không đứng được.</p>
      <RowList<Shot>
        items={shots}
        label="Danh sách cảnh quay"
        addLabel="Thêm cảnh"
        itemLabel={(s, i) => `C${i + 1}${s.content ? `: ${s.content}` : ''}`}
        newItem={() => ({ id: uid('s'), size: 'Trung', content: '', purpose: '', audio: '', durationText: '', source: 'Quay mới', mustHave: false, note: '' })}
        onChange={onChange}
        renderRow={(s, _i, patch) => (
          <div className="erow-fields">
            <SelectField label="Cỡ cảnh" value={SIZES.includes(s.size) ? s.size : 'Khác'} onChange={(v) => patch({ size: v })} options={SIZES.map((x) => ({ value: x, label: x }))} />
            <TextField label="Thời lượng" value={s.durationText} onChange={(v) => patch({ durationText: v })} placeholder="0:06" error={durErr(s.durationText)} />
            <TextField label="Nguồn tư liệu" value={s.source} onChange={(v) => patch({ source: v })} hint="Quay mới / tư liệu / đồ họa" />
            <div className="wide"><TextField label="Nội dung hình" value={s.content} onChange={(v) => patch({ content: v })} /></div>
            <TextField label="Mục đích kể chuyện" value={s.purpose} onChange={(v) => patch({ purpose: v })} />
            <TextField label="Âm thanh" value={s.audio} onChange={(v) => patch({ audio: v })} placeholder="NAT, phỏng vấn…" />
            <TextField label="Ghi chú / đạo đức hình ảnh" value={s.note} onChange={(v) => patch({ note: v })} />
            <label className="check"><input type="checkbox" checked={s.mustHave} onChange={(e) => patch({ mustHave: e.target.checked })} /> Cảnh bắt buộc phải có</label>
          </div>
        )}
      />
      <div className="totals" role="status">
        <span>{shots.length} cảnh · {shots.filter((s) => s.mustHave).length} bắt buộc</span>
        <span>Tổng thời lượng quay dự kiến <b className="tc">{formatDuration(sum.total)}</b></span>
        {sum.invalid.length > 0 && <span className="state-over">{sum.invalid.length} cảnh nhập sai thời lượng</span>}
      </div>
    </div>
  )
}

function TwoColumn({ rows, onChange, target, setTarget, rate, setRate }: { rows: ScriptRow[]; onChange: (r: ScriptRow[]) => void; target: string; setTarget: (v: string) => void; rate: string; setRate: (v: string) => void }) {
  const r = parseRate(rate)
  let total = 0
  let problems = 0
  const perRow = rows.map((row) => {
    const p = parseDuration(row.durationText)
    if (p.ok) { total += p.seconds; return { sec: p.seconds, estimated: false } }
    if ((row.kind === 'VO' || row.kind === 'STANDUP') && row.audio.trim() && r) {
      const est = estimateReadSeconds(row.audio, r)
      total += est
      return { sec: est, estimated: true }
    }
    problems++
    return { sec: null, estimated: false }
  })
  return (
    <div className="stack">
      <div className="erow-fields" style={{ maxWidth: 640 }}>
        <TextField label="Thời lượng mục tiêu" value={target} onChange={setTarget} error={parseDuration(target).ok ? null : 'Nhập dạng m:ss, ví dụ 3:00'} />
        <TextField label="Tốc độ đọc (âm tiết/giây)" value={rate} onChange={setRate} inputMode="decimal" error={r ? null : 'Số từ 1 đến 6'} hint="Mặc định 2,5 là giả định luyện tập; hãy đo người đọc thật." />
      </div>
      <p className="muted small">VO/Standup không nhập thời lượng sẽ được ước tính từ số âm tiết. SOT/NAT/Đồ họa cần thời lượng theo timecode.</p>
      <RowList<ScriptRow>
        items={rows}
        label="Kịch bản hai cột"
        addLabel="Thêm hàng"
        itemLabel={(x, i) => `Hàng ${i + 1} · ${x.kind}`}
        newItem={() => ({ id: uid('r'), visual: '', audio: '', kind: 'VO', durationText: '', cg: '', source: '' })}
        onChange={onChange}
        renderRow={(row, i, patch) => (
          <div className="stack" style={{ gap: 12 }}>
            <div className="two-col">
              <div className="stack" style={{ gap: 8 }}>
                <span className="col-label">Hình</span>
                <TextField label="Cảnh / cỡ cảnh" value={row.visual} onChange={(v) => patch({ visual: v })} multiline rows={3} />
                <TextField label="Chữ trên màn hình (CG)" value={row.cg} onChange={(v) => patch({ cg: v })} />
                <TextField label="Nguồn hình" value={row.source} onChange={(v) => patch({ source: v })} placeholder="Quay mới / tư liệu (ghi chú) / đồ họa" />
              </div>
              <div className="stack" style={{ gap: 8 }}>
                <span className="col-label">Tiếng</span>
                <TextField label={row.kind === 'SOT' ? 'Câu vào … câu ra' : 'Lời / âm thanh'} value={row.audio} onChange={(v) => patch({ audio: v })} multiline rows={3} />
                <SelectField label="Loại" value={row.kind} onChange={(v) => patch({ kind: v })} options={KINDS} />
                <TextField label="Thời lượng" value={row.durationText} onChange={(v) => patch({ durationText: v })} placeholder={perRow[i].estimated ? `≈ ${formatDuration(perRow[i].sec!)} (ước tính)` : '0:08'} error={durErr(row.durationText)} hint={perRow[i].estimated ? `Ước tính ${formatDuration(perRow[i].sec!)} từ ${row.audio.trim().split(/\s+/).length} âm tiết` : undefined} />
              </div>
            </div>
          </div>
        )}
      />
      <BalanceLine total={total} targetText={target} problems={problems} />
    </div>
  )
}

export function ScriptTool() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'script' ? 'script' : 'shots'
  return (
    <ToolPage title="Shot list & kịch bản hai cột" lessonId="L08" intro="Lập chuỗi cảnh trước khi quay, rồi ghép hình – tiếng thành kịch bản có thời lượng kiểm soát được. Sắp xếp bằng nút lên/xuống hoặc kéo-thả.">
      {(p, update) => (
        <>
          <Tabs label="Chọn công cụ" value={tab} onChange={(v) => setParams({ tab: v }, { replace: true })} tabs={[{ id: 'shots', label: `Shot list (${p.shots.length})` }, { id: 'script', label: `Kịch bản hai cột (${p.script.length})` }]} />
          {tab === 'shots' ? (
            <ShotList shots={p.shots} onChange={(s) => update((x) => { x.shots = s })} />
          ) : (
            <TwoColumn rows={p.script} onChange={(r) => update((x) => { x.script = r })} target={p.scriptTargetText} setTarget={(v) => update((x) => { x.scriptTargetText = v })} rate={p.readingRate} setRate={(v) => update((x) => { x.readingRate = v })} />
          )}
        </>
      )}
    </ToolPage>
  )
}
