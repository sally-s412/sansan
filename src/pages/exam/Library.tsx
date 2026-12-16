import { useDocumentTitle, ExternalLink } from '../../components/ui'
import { bank, NEEDS_REVIEW, BY_ID } from '../../content/exam'
import { BLUEPRINTS, SIMULATION_LABEL } from '../../content/exam/blueprint'
import { formsOf } from '../../content/exam/forms'
import { NOTICES, OFFICIAL_FORMAT } from '../../content/exam/profiles'
import { REVIEW_DATE, SOURCES } from '../../content/exam/sources'
import type { Subject } from '../../content/exam/types'
import { BASE, PageHead, SUBJECT_LABEL } from './shared'

/** Số câu VERIFIED theo nhóm blueprint và số đề độc lập (không trùng câu) mà ngân hàng hiện đủ cho. */
export function blueprintMatrix(subject: Subject) {
  const bp = BLUEPRINTS[subject]
  const verified = bank(subject).filter((q) => q.status === 'VERIFIED')
  return bp.groups.map((g) => {
    const available = verified.filter((q) => g.topics.includes(q.topic)).length
    return { ...g, available, formsPossible: Math.floor(available / g.perForm), neededFor5: Math.max(0, g.perForm * 5 - available) }
  })
}

export function LibraryPage() {
  useDocumentTitle('Nguồn & thông báo')
  const bankSources = SOURCES.filter((s) => s.status === 'bank')
  const refSources = SOURCES.filter((s) => s.status === 'reference')
  return (
    <div className="x-page">
      <PageHead title="Nguồn, thông báo và ma trận đề" back={{ to: BASE, label: 'Ôn thi' }} lede={`Đối chiếu lần gần nhất: ${REVIEW_DATE}. Luôn kiểm tra văn bản gốc và thông báo của Hội đồng trước ngày thi.`} />

      <section className="x-section" aria-labelledby="h-notice">
        <div className="x-section-head"><h2 id="h-notice">Thông báo tuyển dụng</h2></div>
        <div className="x-split">
          {NOTICES.map((n) => (
            <article key={n.id} className="x-card">
              <h3>{n.title}</h3>
              <p className="small">{n.basis}.</p>
              <dl className="x-facts"><div><dt>Nhận hồ sơ</dt><dd>{n.filingWindow}</dd></div><div><dt>Vị trí</dt><dd>{n.positions}</dd></div></dl>
              <ExternalLink href={n.url}>Đọc thông báo (đối chiếu {n.checkedAt})</ExternalLink>
            </article>
          ))}
        </div>
        <p className="small muted">{OFFICIAL_FORMAT.round1.notes} {OFFICIAL_FORMAT.unknown}</p>
      </section>

      <section className="x-section" aria-labelledby="h-matrix">
        <div className="x-section-head"><h2 id="h-matrix">Ma trận đề mô phỏng</h2></div>
        <p className="small">{SIMULATION_LABEL} Thông báo không công bố tỷ trọng theo chuyên đề — phân bổ dưới đây là thiết kế luyện tập của SanSan.</p>
        {(['law', 'english'] as Subject[]).map((s) => {
          const rows = blueprintMatrix(s)
          return (
            <div key={s} className="table-wrap" style={{ marginBottom: 16 }}>
              <table className="tbl">
                <caption className="sr-only">Ma trận {SUBJECT_LABEL[s]}</caption>
                <thead><tr><th>{SUBJECT_LABEL[s]} — nhóm</th><th className="num">Câu/đề</th><th className="num">Câu đã đối chiếu</th><th className="num">Đủ cho (đề)</th><th className="num">Thiếu để đủ 5 đề</th></tr></thead>
                <tbody>
                  {rows.map((r) => <tr key={r.id}><td>{r.label}</td><td className="num">{r.perForm}</td><td className="num">{r.available}</td><td className="num">{r.formsPossible}</td><td className="num">{r.neededFor5}</td></tr>)}
                  <tr><td><b>Tổng · đã phát hành {formsOf(s).length} đề cố định</b></td><td className="num"><b>60</b></td><td className="num"><b>{rows.reduce((a, r) => a + r.available, 0)}</b></td><td className="num"><b>{Math.min(...rows.map((r) => r.formsPossible))}</b></td><td className="num"><b>{rows.reduce((a, r) => a + r.neededFor5, 0)}</b></td></tr>
                </tbody>
              </table>
            </div>
          )
        })}
        {Object.keys(NEEDS_REVIEW).length > 0 && (
          <div className="notice notice-review"><div><p><b>{Object.keys(NEEDS_REVIEW).length} câu đang chờ rà soát</b> — không dùng trong đề tính điểm:</p>
            <ul className="small">{Object.entries(NEEDS_REVIEW).map(([id, why]) => <li key={id}><b>{id}</b>: {BY_ID.get(id)?.prompt} — {why}</li>)}</ul></div></div>
        )}
      </section>

      <section className="x-section" aria-labelledby="h-src">
        <div className="x-section-head"><h2 id="h-src">Văn bản dùng tạo câu hỏi ({bankSources.length})</h2></div>
        <ul className="x-sources">{bankSources.map((s) => <li key={s.id}><ExternalLink href={s.url}>{s.name}</ExternalLink><span className="small muted"> — {s.focus}</span>{s.detailUrl && <> · <ExternalLink href={s.detailUrl}>Hướng dẫn</ExternalLink></>}</li>)}</ul>
        <div className="x-section-head"><h2>Đọc thêm — chưa tạo câu hỏi ({refSources.length})</h2></div>
        <ul className="x-sources">{refSources.map((s) => <li key={s.id}><ExternalLink href={s.url}>{s.name}</ExternalLink><span className="small muted"> — {s.focus}</span></li>)}</ul>
      </section>
    </div>
  )
}
