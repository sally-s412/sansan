import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { scenarioById } from '../../content/scenarios'
import { lessonById } from '../../content'
import type { ScenarioChoice } from '../../content/types'
import { actions } from '../../lib/actions'
import { useData } from '../../lib/store'
import { Notice, SimBadge, useDocumentTitle } from '../../components/ui'
import { Icon } from '../../components/icons'
import { NotFound } from '../NotFound'

const QUALITY: Record<ScenarioChoice['quality'], string> = { manh: 'Lựa chọn vững', 'chap-nhan': 'Chấp nhận được – có tranh luận', 'rui-ro': 'Rủi ro cao' }

export function ScenarioPage() {
  const { scenarioId = '' } = useParams()
  const sc = scenarioById.get(scenarioId)
  useDocumentTitle(sc?.title ?? 'Không tìm thấy')
  const [runId, setRunId] = useState<string | null>(null)
  const run = useData((d) => d.scenarioRuns.find((r) => r.id === runId))
  const [revealAll, setRevealAll] = useState(false)
  if (!sc) return <NotFound />

  const steps = run?.steps ?? []
  const last = steps.at(-1)
  const lastNode = last && sc.nodes.find((n) => n.id === last.nodeId)
  const lastChoice = lastNode?.choices.find((c) => c.id === last?.choiceId)
  const currentNodeId = !run ? null : steps.length === 0 ? sc.start : lastChoice?.next ?? null
  const node = currentNodeId ? sc.nodes.find((n) => n.id === currentNodeId) : null
  const finished = !!run && !node

  return (
    <div className="content reading">
      <nav className="small" aria-label="Breadcrumb"><Link to="/thuc-hanh">Thực hành</Link> / Tình huống</nav>
      <div className="page-head" style={{ marginTop: 10 }}>
        <div className="eyebrow"><SimBadge /> Vai của bạn: {sc.role}</div>
        <h1>{sc.title}</h1>
        <p className="lede">{sc.brief}</p>
      </div>

      {!run ? (
        <button className="btn btn-primary" onClick={() => { setRunId(actions.startScenario(sc.id)); setRevealAll(false) }}>Bắt đầu tình huống</button>
      ) : (
        <div className="stack">
          {steps.map((s, i) => {
            const n = sc.nodes.find((x) => x.id === s.nodeId)!
            const c = n.choices.find((x) => x.id === s.choiceId)!
            return (
              <div key={i} className="card">
                <p className="small muted" style={{ marginBottom: 4 }}>Quyết định {i + 1}</p>
                <p>{n.situation}</p>
                <p><b>Bạn chọn:</b> {c.label}</p>
                <p><b>Hệ quả:</b> {c.consequence}</p>
                <p className="small"><b className={`q-${c.quality}`}>{QUALITY[c.quality]}.</b> {c.reasoning}</p>
              </div>
            )
          })}

          {node && (
            <section className="card" aria-live="polite">
              <p className="small muted" style={{ marginBottom: 4 }}>Quyết định {steps.length + 1}</p>
              <h2 style={{ fontSize: '1.15rem' }}>{node.situation}</h2>
              {node.documents?.map((d) => <div key={d.title} className="doc"><b>{d.title}</b><br />{d.body}</div>)}
              <div style={{ marginTop: 12 }}>
                {node.choices.map((c) => (
                  <button key={c.id} className="choice" onClick={() => { const next = c.next ? sc.nodes.find((n) => n.id === c.next) : null; actions.chooseInScenario(run.id, node.id, c.id, !next) }}>
                    {c.label}
                  </button>
                ))}
              </div>
            </section>
          )}

          {finished && (
            <section className="card feature">
              <h2>Debrief</h2>
              <h3>Nguyên tắc rút ra</h3>
              <ul>{sc.debrief.principles.map((x) => <li key={x}>{x}</li>)}</ul>
              <h3>Câu hỏi thảo luận (không có đáp án duy nhất)</h3>
              <ul>{sc.debrief.discussion.map((x) => <li key={x}>{x}</li>)}</ul>
              <p>Bài liên quan: {sc.debrief.linkedLessons.map((l) => <Link key={l} className="chip" to={`/bai/${l}`}>{lessonById.get(l)!.title}</Link>)}</p>
              <div className="row">
                <button className="btn btn-primary" onClick={() => { setRunId(actions.startScenario(sc.id)); setRevealAll(false) }}><Icon name="history" /> Chơi lại với lựa chọn khác</button>
                <button className="btn" onClick={() => setRevealAll((v) => !v)} aria-expanded={revealAll}>{revealAll ? 'Ẩn' : 'Xem'} mọi lựa chọn và hệ quả</button>
              </div>
              {revealAll && (
                <div className="stack" style={{ marginTop: 16 }}>
                  {sc.nodes.map((n) => (
                    <div key={n.id}>
                      <p style={{ fontWeight: 600 }}>{n.situation}</p>
                      <ul>{n.choices.map((c) => <li key={c.id}><b className={`q-${c.quality}`}>{QUALITY[c.quality]}:</b> {c.label} → {c.consequence} <span className="muted">({c.reasoning})</span></li>)}</ul>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
          <Notice kind="info"><p>Đánh giá lựa chọn là quan điểm biên soạn của SanSan dựa trên nguyên tắc nghề phổ biến; nhiều tình huống có tranh luận chính đáng.</p></Notice>
        </div>
      )}
    </div>
  )
}
