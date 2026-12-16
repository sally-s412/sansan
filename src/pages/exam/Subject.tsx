import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { useDocumentTitle } from '../../components/ui'
import { bank, NEEDS_REVIEW } from '../../content/exam'
import { SOURCES } from '../../content/exam/sources'
import { ENGLISH_TOPICS } from '../../content/exam/english'
import { examActions } from '../../lib/examActions'
import { shuffled } from '../../lib/examState'
import type { Question, Subject } from '../../content/exam/types'
import { BASE, Meter, PageHead, pct, SUBJECT_LABEL, SourceLink, usePrep, useProfile } from './shared'

/** Chọn câu luyện tập; bài đọc/điền từ được lấy trọn nhóm để không tách câu khỏi đoạn văn. */
export function pickStudy(pool: readonly Question[], size: number): Question[] {
  const units = new Map<string, Question[]>()
  for (const q of pool) { const k = q.groupId ?? q.id; units.set(k, [...(units.get(k) ?? []), q]) }
  const out: Question[] = []
  for (const u of shuffled([...units.values()])) { if (out.length >= size) break; out.push(...u) }
  return out
}

export function SubjectPage({ subject }: { subject: Subject }) {
  useDocumentTitle(SUBJECT_LABEL[subject])
  const nav = useNavigate()
  const prep = usePrep()
  const { profile } = useProfile()
  const [cards, setCards] = useState<Question[] | null>(null)
  const all = bank(subject)
  const verified = all.filter((q) => q.status === 'VERIFIED')
  const topics = subject === 'law'
    ? SOURCES.filter((s) => s.status === 'bank').map((s) => ({ id: s.id, name: s.name, desc: s.focus }))
    : ENGLISH_TOPICS.map((t) => ({ id: t.id, name: t.name, desc: t.desc }))
  const wrong = verified.filter((q) => prep.progress[q.id]?.lastCorrect === false)
  const fresh = verified.filter((q) => !prep.progress[q.id])

  const start = (pool: Question[], title: string, size = 10) => {
    if (prep.active && !window.confirm(prep.active.mode === 'exam' ? 'Bạn đang có bài thi thử chưa nộp. Hãy nộp bài trước khi luyện tập.' : 'Bỏ phiên luyện tập đang dở để bắt đầu phiên mới?')) return
    if (prep.active?.mode === 'exam') return nav(BASE + '/phong-thi')
    if (prep.active) examActions.abandon(prep.active.id)
    const qs = pickStudy(pool, size)
    if (examActions.start(subject, title, 'study', qs, qs.length, { keepOrder: true })) nav(BASE + '/luyen')
  }

  if (cards) return <Flashcards subject={subject} cards={cards} onExit={() => setCards(null)} />

  return (
    <div className="x-page">
      <PageHead eyebrow="Vòng 1 · Học" title={SUBJECT_LABEL[subject]} back={{ to: BASE, label: 'Ôn thi' }}
        lede={subject === 'law' ? 'Mỗi câu gắn điều khoản và đường dẫn văn bản gốc. Phản hồi ngay sau khi kiểm tra.' : 'Câu hỏi do SanSan biên soạn theo dạng thường gặp; giải thích bằng tiếng Việt.'} />

      <section className="x-modes" aria-label="Cách luyện">
        <button className="x-mode" onClick={() => start(verified, `Luyện nhanh ${SUBJECT_LABEL[subject]}`)}><Icon name="practice" /><span><b>Luyện nhanh 10 câu</b><span className="small muted">Trộn mọi chủ đề, có phản hồi</span></span></button>
        <button className="x-mode" disabled={!fresh.length} onClick={() => start(fresh, 'Câu chưa làm')}><Icon name="plus" /><span><b>Câu chưa làm</b><span className="small muted">{fresh.length} câu</span></span></button>
        <button className="x-mode" disabled={!wrong.length} onClick={() => start(wrong, 'Luyện lại câu sai', 20)}><Icon name="refresh" /><span><b>Luyện lại câu sai</b><span className="small muted">{wrong.length} câu sai gần nhất</span></span></button>
        <button className="x-mode" onClick={() => setCards(shuffled(verified.filter((q) => !q.groupId)).slice(0, 20))}><Icon name="copy" /><span><b>Thẻ ghi nhớ</b><span className="small muted">20 thẻ, lật để xem đáp án</span></span></button>
      </section>

      <section className="x-section" aria-labelledby="h-topics">
        <div className="x-section-head"><h2 id="h-topics">Chủ đề</h2><span className="small muted">{verified.length} câu đã đối chiếu{subject === 'law' && Object.keys(NEEDS_REVIEW).length ? ` · ${Object.keys(NEEDS_REVIEW).length} câu chờ rà soát (không dùng)` : ''}</span></div>
        <div className="x-topics">
          {topics.map((t) => {
            const qs = verified.filter((q) => q.topic === t.id)
            if (!qs.length) return null
            const done = qs.filter((q) => prep.progress[q.id]).length
            const right = qs.filter((q) => prep.progress[q.id]?.lastCorrect).length
            const focus = profile.focusTopics.includes(t.id)
            return (
              <article key={t.id} className="x-topic">
                <div className="x-topic-body">
                  <h3>{t.name} {focus && <span className="x-tag x-tag-accent">Ưu tiên cho vị trí</span>}</h3>
                  <p className="small muted">{t.desc}</p>
                  <div className="x-group-meta"><span>{qs.length} câu</span><span>{done} đã làm · {right} đúng gần nhất</span></div>
                  <Meter value={pct(done, qs.length)} label={`Tiến độ ${t.name}`} />
                </div>
                <button className="btn btn-sm" onClick={() => start(qs, t.name)}>Luyện</button>
              </article>
            )
          })}
        </div>
      </section>
      <p className="small muted">Muốn làm bài có giờ? <Link to={`${BASE}/thi-thu?mon=${subject}`}>Thi thử 60 câu / 60 phút</Link>.</p>
    </div>
  )
}

function Flashcards({ subject, cards, onExit }: { subject: Subject; cards: Question[]; onExit: () => void }) {
  const [i, setI] = useState(0)
  const [flip, setFlip] = useState(false)
  const q = cards[i]
  const known = useMemo(() => new Set<string>(), [])
  if (!q) return null
  const go = (n: number) => { setFlip(false); setI(Math.max(0, Math.min(cards.length - 1, n))) }
  return (
    <div className="x-page x-narrow">
      <PageHead eyebrow={`Thẻ ghi nhớ · ${SUBJECT_LABEL[subject]}`} title={`Thẻ ${i + 1}/${cards.length}`} actions={<button className="btn btn-ghost" onClick={onExit}>Thoát</button>} />
      <button className={`x-flash${flip ? ' is-flipped' : ''}`} onClick={() => setFlip((f) => !f)} aria-live="polite">
        {!flip ? <><span className="eyebrow">Câu hỏi</span><span className="x-flash-text">{q.prompt}</span><span className="small muted">Chạm để xem đáp án</span></>
          : <><span className="eyebrow">Đáp án</span><span className="x-flash-text">{q.options[q.answer]}</span><span className="small">{q.explanation}</span></>}
      </button>
      {flip && <SourceLink q={q} />}
      <div className="x-pager">
        <button className="btn" disabled={i === 0} onClick={() => go(i - 1)}><Icon name="arrowLeft" /> Trước</button>
        <button className="btn btn-primary" onClick={() => { known.add(q.id); i === cards.length - 1 ? onExit() : go(i + 1) }}>{i === cards.length - 1 ? 'Xong' : 'Tiếp'} <Icon name="arrowRight" /></button>
      </div>
      <p className="small muted">Thẻ ghi nhớ không ghi vào thống kê đúng/sai; hãy dùng “Luyện” để được ghi nhận.</p>
    </div>
  )
}
