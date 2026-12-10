import { RowList } from '../../components/RowList'
import { Notice, SelectField, TextField } from '../../components/ui'
import { FACT_STATUS_LABEL, type FactRow, type FactStatus } from '../../lib/schema'
import { uid } from '../../lib/text'
import { ToolPage } from './common'

const STATUS_OPTS = (Object.keys(FACT_STATUS_LABEL) as FactStatus[]).map((v) => ({ value: v, label: FACT_STATUS_LABEL[v] }))
const looksLikeUrl = (s: string) => /^https?:\/\//i.test(s.trim())

export function VerificationTool() {
  return (
    <ToolPage title="Verification board" lessonId="L04" intro="Mỗi dòng một khẳng định. Trạng thái do bạn quyết định dựa trên chứng cứ — app không bao giờ tự đánh dấu “đã xác nhận”, kể cả khi bạn dán URL.">
      {(p, update) => {
        const counts = STATUS_OPTS.map((o) => ({ ...o, n: p.facts.filter((f) => f.status === o.value).length }))
        return (
          <div className="stack" style={{ maxWidth: 980 }}>
            <div className="row small" role="status">{counts.map((c) => <span key={c.value} className={`badge ${c.value === 'da-xac-nhan' ? 'badge-learn' : c.value === 'mau-thuan' ? 'badge-danger' : c.value === 'chua-kiem-tra' ? 'badge-none' : 'badge-review'}`}>{c.label}: {c.n}</span>)}</div>
            <RowList<FactRow>
              items={p.facts}
              label="Danh sách khẳng định"
              addLabel="Thêm khẳng định"
              itemLabel={(f, i) => `K${i + 1}${f.claim ? `: ${f.claim}` : ''}`}
              newItem={() => ({ id: uid('f'), claim: '', source: '', evidence: '', status: 'chua-kiem-tra', conflict: '', todo: '', owner: '', due: '' })}
              confirmDelete={(f) => !f.claim.trim() || confirm('Xóa khẳng định này?')}
              onChange={(facts) => update((x) => { x.facts = facts })}
              renderRow={(f, _i, patch) => {
                const sourceIsUrl = looksLikeUrl(f.source) || looksLikeUrl(f.evidence)
                const warnConfirmed = f.status === 'da-xac-nhan' && !f.evidence.trim()
                return (
                  <div className="erow-fields">
                    <div className="wide"><TextField label="Khẳng định" value={f.claim} onChange={(v) => patch({ claim: v })} multiline rows={2} hint="Một mệnh đề có thể đúng/sai. Tách nếu có nhiều ý." /></div>
                    <TextField label="Nguồn" value={f.source} onChange={(v) => patch({ source: v })} hint="Ai/đâu nói điều này? Trực tiếp hay gián tiếp?" />
                    <TextField label="Chứng cứ" value={f.evidence} onChange={(v) => patch({ evidence: v })} hint="Văn bản, dữ liệu, quan sát, nhân chứng…" />
                    <SelectField label="Trạng thái xác minh" value={f.status} onChange={(v) => patch({ status: v })} options={STATUS_OPTS} />
                    <TextField label="Mâu thuẫn" value={f.conflict} onChange={(v) => patch({ conflict: v })} hint="Có nguồn nào nói khác?" />
                    <div className="wide"><TextField label="Việc cần làm tiếp" value={f.todo} onChange={(v) => patch({ todo: v })} /></div>
                    <TextField label="Người phụ trách" value={f.owner} onChange={(v) => patch({ owner: v })} />
                    <TextField label="Hạn" value={f.due} onChange={(v) => patch({ due: v })} placeholder="Ví dụ: 16:00 thứ Ba" />
                    {(sourceIsUrl || warnConfirmed) && (
                      <div className="wide">
                        <Notice kind="review">
                          {sourceIsUrl && <p>Đường link chỉ cho biết thông tin đã xuất hiện ở đâu — chưa phải xác minh. Ai đăng, khi nào, bằng chứng gốc là gì?</p>}
                          {warnConfirmed && <p>Đang đánh dấu “Đã xác nhận” nhưng chưa ghi chứng cứ. Chứng cứ độc lập nào xác nhận khẳng định này?</p>}
                        </Notice>
                      </div>
                    )}
                  </div>
                )
              }}
            />
          </div>
        )
      }}
    </ToolPage>
  )
}
