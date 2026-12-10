import { TextField } from '../../components/ui'
import type { Pitch } from '../../lib/schema'
import { ToolPage } from './common'
import { rubricById } from '../../content/catalog'

const FIELDS: { key: keyof Pitch; label: string; hint: string; rows: number }[] = [
  { key: 'problem', label: '1. Vấn đề / câu hỏi đề tài', hint: 'Một câu hỏi cụ thể, kiểm chứng được — không chỉ là tên chủ đề.', rows: 2 },
  { key: 'audience', label: '2. Công chúng', hint: 'Nhóm cụ thể và vì sao họ cần biết bây giờ.', rows: 2 },
  { key: 'angle', label: '3. Góc tiếp cận', hint: 'Lát cắt cụ thể; nói được trong một câu.', rows: 2 },
  { key: 'newsValue', label: '4. Giá trị tin', hint: 'Thời sự, ảnh hưởng, gần gũi, bất thường, xung đột, con người… — đề tài mạnh ở đâu?', rows: 2 },
  { key: 'evidence', label: '5. Chứng cứ dự kiến', hint: 'Ghi rõ đã có gì, còn thiếu gì, lấy ở đâu.', rows: 3 },
  { key: 'characters', label: '6. Nhân vật / nguồn', hint: 'Ai, vai trò của họ, khả năng tiếp cận.', rows: 2 },
  { key: 'visuals', label: '7. Hình ảnh / âm thanh', hint: 'Với truyền hình: có gì để quay? Tiếng hiện trường?', rows: 2 },
  { key: 'risks', label: '8. Rủi ro', hint: 'Pháp lý, an toàn, đạo đức, khả thi — và cách giảm thiểu.', rows: 3 },
]

export function PitchTool() {
  return (
    <ToolPage title="Story pitch" lessonId="L03" intro="Pitch một trang đủ để biên tập quyết định. Pitch là giả thuyết làm việc: nếu chứng cứ dẫn sang hướng khác, hãy điều chỉnh và báo lại.">
      {(p, update) => {
        const filled = FIELDS.filter((f) => p.pitch[f.key].trim()).length
        const rb = rubricById.get('rb-pitch')!
        return (
          <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr)', maxWidth: 820 }}>
            <p className="small muted" role="status">{filled}/8 mục đã điền.</p>
            {FIELDS.map((f) => (
              <TextField key={f.key} label={f.label} hint={f.hint} multiline rows={f.rows} value={p.pitch[f.key]} onChange={(v) => update((x) => { x.pitch[f.key] = v })} />
            ))}
            <details className="card">
              <summary style={{ fontWeight: 600, cursor: 'pointer' }}>Tự rà theo rubric pitch</summary>
              <ul className="small" style={{ marginTop: 10 }}>{rb.criteria.map((c) => <li key={c.id}><b>{c.name}:</b> mức tốt = {c.levels[2]}.</li>)}</ul>
            </details>
          </div>
        )
      }}
    </ToolPage>
  )
}
