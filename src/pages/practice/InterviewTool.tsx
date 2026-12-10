import { RowList } from '../../components/RowList'
import { Notice, TextField } from '../../components/ui'
import type { Interview, InterviewQ } from '../../lib/schema'
import { uid } from '../../lib/text'
import { ToolPage } from './common'

/** Dấu hiệu câu hỏi đóng/dẫn dắt — chỉ là gợi ý tự rà, không phải chấm điểm. */
function questionHints(q: string): string[] {
  const s = q.toLowerCase().trim()
  const out: string[] = []
  if (!s) return out
  if (/(phải không|đúng không|có phải|chắc hẳn|hẳn là|không\?$)/.test(s)) out.push('Có thể là câu hỏi dẫn dắt hoặc đóng — thử bắt đầu bằng “Điều gì…”, “Như thế nào…”, “Kể cho tôi…”.')
  if ((s.match(/\?/g) ?? []).length > 1 || s.length > 160) out.push('Câu hỏi có nhiều ý — tách thành nhiều câu ngắn.')
  return out
}

export function InterviewTool() {
  return (
    <ToolPage title="Interview planner" lessonId="L05" intro="Mỗi cuộc phỏng vấn có mục tiêu gắn với khẳng định trong bảng dữ kiện. Chuẩn bị câu hỏi mở, câu hỏi tiếp nối và tư liệu đối chiếu.">
      {(p, update) => (
        <div className="stack" style={{ maxWidth: 900 }}>
          {p.facts.length > 0 && (
            <details className="card card-tight">
              <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Khẳng định trong bảng dữ kiện ({p.facts.length})</summary>
              <ol className="small" style={{ marginTop: 8 }}>{p.facts.map((f) => <li key={f.id}>{f.claim || '(trống)'} — {f.status}</li>)}</ol>
            </details>
          )}
          <RowList<Interview>
            items={p.interviews}
            label="Các cuộc phỏng vấn"
            addLabel="Thêm cuộc phỏng vấn"
            itemLabel={(iv, i) => iv.interviewee || `Cuộc phỏng vấn ${i + 1}`}
            newItem={() => ({ id: uid('iv'), interviewee: '', goal: '', materials: '', questions: [] })}
            confirmDelete={(iv) => (!iv.goal && iv.questions.length === 0) || confirm('Xóa cuộc phỏng vấn này và các câu hỏi?')}
            onChange={(ivs) => update((x) => { x.interviews = ivs })}
            renderRow={(iv, _i, patch) => (
              <div className="stack">
                <div className="erow-fields">
                  <TextField label="Người được phỏng vấn" value={iv.interviewee} onChange={(v) => patch({ interviewee: v })} placeholder="Vai trò, không cần tên thật" />
                  <TextField label="Tư liệu mang theo để đối chiếu" value={iv.materials} onChange={(v) => patch({ materials: v })} />
                  <div className="wide"><TextField label="Mục tiêu" multiline rows={2} value={iv.goal} onChange={(v) => patch({ goal: v })} hint="Sau cuộc phỏng vấn, tôi cần có ___ để làm rõ khẳng định ___." /></div>
                </div>
                <div>
                  <div className="field-label" style={{ marginBottom: 8 }}>Câu hỏi ({iv.questions.length})</div>
                  <RowList<InterviewQ>
                    items={iv.questions}
                    label={`Câu hỏi cho ${iv.interviewee || 'nhân vật'}`}
                    addLabel="Thêm câu hỏi"
                    itemLabel={(q, i) => `Câu ${i + 1}${q.question ? `: ${q.question}` : ''}`}
                    newItem={() => ({ id: uid('q'), question: '', followUp: '' })}
                    onChange={(qs) => patch({ questions: qs })}
                    renderRow={(q, _j, patchQ) => {
                      const hints = questionHints(q.question)
                      return (
                        <div className="erow-fields">
                          <TextField label="Câu hỏi chính" value={q.question} onChange={(v) => patchQ({ question: v })} multiline rows={2} />
                          <TextField label="Câu hỏi tiếp nối (follow-up)" value={q.followUp} onChange={(v) => patchQ({ followUp: v })} multiline rows={2} hint="Ví dụ? Con số từ đâu? Lần gần nhất khi nào?" />
                          {hints.length > 0 && <div className="wide"><Notice kind="review">{hints.map((h) => <p key={h}>{h}</p>)}</Notice></div>}
                        </div>
                      )
                    }}
                  />
                </div>
              </div>
            )}
          />
          <p className="small muted">Gợi ý “câu hỏi dẫn dắt” dựa trên vài mẫu câu đơn giản để bạn tự rà — không phải đánh giá chuyên môn.</p>
        </div>
      )}
    </ToolPage>
  )
}
