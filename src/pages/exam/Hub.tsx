import { Link } from 'react-router-dom'
import { Icon } from '../../components/icons'
import { useDocumentTitle } from '../../components/ui'
import { LAW, ENGLISH, readyBank } from '../../content/exam'
import { formsOf } from '../../content/exam/forms'
import { forTrack, WRITING, INTERVIEW } from '../../content/exam/round2'
import { noticeOf, OFFICIAL_FORMAT, TRACK_LABEL } from '../../content/exam/profiles'
import { examActions } from '../../lib/examActions'
import { sessionKind } from '../../lib/examState'
import { BASE, Meter, PageHead, pct, SimLabel, SUBJECT_LABEL, fmtDate, usePrep, useProfile } from './shared'

export function Hub() {
  useDocumentTitle('Ôn thi viên chức')
  const prep = usePrep()
  const { choice, profile } = useProfile()
  const notice = noticeOf(profile)
  const englishExempt = choice?.englishExempt === true
  const active = prep.active
  const lastMock = prep.attempts.find((a) => sessionKind(a) === 'mock')
  const tasks = profile.round2Available ? forTrack(profile.track) : []
  const submittedTasks = tasks.filter((t) => prep.writing[t.id]?.submittedAt).length
  const subjects = [
    { subject: 'law' as const, bank: LAW, desc: 'Luật Viên chức 2025, tuyển dụng – quản lý viên chức, vị trí việc làm, pháp luật báo chí, Đài TNVN.' },
    { subject: 'english' as const, bank: ENGLISH, desc: 'Ngữ pháp, từ vựng, nhận diện lỗi, đọc hiểu và điền từ — giải thích bằng tiếng Việt.' },
  ]

  return (
    <div className="x-page">
      <PageHead title="Ôn thi viên chức" lede="Học theo chủ đề có giải thích, thi thử đúng format công bố, luyện viết và phỏng vấn vòng 2." />

      <section className="x-profile" aria-labelledby="h-profile">
        <div className="x-profile-main">
          <div className="eyebrow">Hồ sơ ôn thi</div>
          <h2 id="h-profile">{profile.agency === 'CHUNG' ? profile.position : `${profile.agencyName} · ${profile.position}`}</h2>
          {notice ? <p className="small muted">{notice.basis}. Nhận hồ sơ: {notice.filingWindow}.</p> : <p className="small muted">Chưa gắn với một thông báo cụ thể.</p>}
          <dl className="x-facts">
            <div><dt>Ngày thi</dt><dd>{choice?.examDate ? new Date(choice.examDate).toLocaleDateString('vi-VN') : 'Chưa xác định'}</dd></div>
            <div><dt>Tiếng Anh</dt><dd>{englishExempt ? 'Bạn đã đánh dấu được miễn' : 'Có luyện (mặc định)'}</dd></div>
            <div><dt>Vòng 2</dt><dd>{profile.round2Available ? TRACK_LABEL[profile.track] : 'Không có trong SanSan'}</dd></div>
          </dl>
        </div>
        <Link className="btn" to={BASE + '/ho-so'}><Icon name="edit" /> {choice ? 'Đổi hồ sơ' : 'Chọn vị trí dự tuyển'}</Link>
      </section>

      <section className="x-continue" aria-label="Tiếp tục">
        {active ? (
          <div className="x-continue-card">
            <div><div className="eyebrow">{sessionKind(active) === 'mock' ? 'Bài thi đang làm' : 'Phiên luyện đang dở'}</div>
              <h2>{active.title}</h2>
              <p className="small muted">{Object.keys(active.answers).length}/{active.questionIds.length} câu đã trả lời{active.deadlineAt ? ` · hạn nộp ${new Date(active.deadlineAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}` : ''}</p></div>
            <Link className="btn btn-primary" to={BASE + (active.mode === 'exam' ? '/phong-thi' : '/luyen')}>Tiếp tục <Icon name="arrowRight" /></Link>
          </div>
        ) : (
          <div className="x-continue-card">
            <div><div className="eyebrow">Vòng 1 · 60 câu / 60 phút mỗi phần</div>
              <h2>{lastMock ? 'Thi thử đề tiếp theo' : 'Làm bài thi thử đầu tiên'}</h2>
              <p className="small muted">{lastMock ? `Lần gần nhất: ${lastMock.title} — ${lastMock.correct}/${lastMock.questionIds.length} câu đúng (${fmtDate(lastMock.completedAt)}).` : 'Đề cố định đủ 60 câu đã đối chiếu nguồn, có đồng hồ, không hiện đáp án trước khi nộp.'}</p></div>
            <div className="row">
              <Link className="btn btn-primary" to={BASE + '/thi-thu'}>Thi thử <Icon name="arrowRight" /></Link>
              <Link className="btn" to={BASE + '/kien-thuc'}>Tiếp tục học</Link>
            </div>
          </div>
        )}
      </section>

      <section className="x-section" aria-labelledby="h-groups">
        <div className="x-section-head"><h2 id="h-groups">Ba nhóm ôn tập</h2></div>
        <div className="x-groups">
          {subjects.map(({ subject, bank, desc }) => {
            const learned = bank.filter((q) => prep.progress[q.id]).length
            const exempt = subject === 'english' && englishExempt
            return (
              <article key={subject} className={`x-group${exempt ? ' is-muted' : ''}`}>
                <div className="x-group-top"><span className="x-tag">Vòng 1</span><span className="small muted">{formsOf(subject).length} đề cố định</span></div>
                <h3>{SUBJECT_LABEL[subject]}</h3>
                <p className="small">{desc}</p>
                {exempt && <p className="small muted">Bạn đã đánh dấu được miễn phần này; vẫn có thể luyện.</p>}
                <div className="x-group-meta"><span><b>{readyBank(subject).length}</b> câu đã đối chiếu</span><span>{learned} đã làm</span></div>
                <Meter value={pct(learned, bank.length)} label={`Tiến độ ${SUBJECT_LABEL[subject]}`} />
                <div className="row"><Link className="btn btn-sm" to={BASE + (subject === 'law' ? '/kien-thuc' : '/tieng-anh')}>Học theo chủ đề</Link><Link className="btn btn-sm btn-ghost" to={BASE + '/thi-thu?mon=' + subject}>Thi thử</Link></div>
              </article>
            )
          })}
          <article className={`x-group${profile.round2Available ? '' : ' is-muted'}`}>
            <div className="x-group-top"><span className="x-tag">Vòng 2</span><span className="small muted">Viết 180′ · Phỏng vấn 30′</span></div>
            <h3>Nghiệp vụ chuyên ngành</h3>
            <p className="small">{profile.round2Note}</p>
            {profile.round2Available ? (
              <>
                <div className="x-group-meta"><span><b>{tasks.length}</b> đề cho vị trí này</span><span>{submittedTasks} đã nộp · {INTERVIEW.length} câu phỏng vấn</span></div>
                <Meter value={pct(submittedTasks, tasks.length)} label="Tiến độ vòng 2" />
                <div className="row"><Link className="btn btn-sm" to={BASE + '/vong-2'}>Mở vòng 2</Link><Link className="btn btn-sm btn-ghost" to={BASE + '/phong-van'}>Phỏng vấn thử</Link></div>
              </>
            ) : <Link className="btn btn-sm" to={BASE + '/vong-2'}>Xem {WRITING.length} đề báo chí (tham khảo)</Link>}
          </article>
        </div>
      </section>

      {prep.attempts.length > 0 && (
        <section className="x-section" aria-labelledby="h-recent">
          <div className="x-section-head"><h2 id="h-recent">Kết quả gần đây</h2><Link to={BASE + '/lich-su'} className="small">Xem tất cả</Link></div>
          <ul className="x-list">
            {prep.attempts.slice(0, 4).map((a) => (
              <li key={a.id}><Link to={`${BASE}/ket-qua/${a.id}`}>
                <span><b>{a.title}</b><span className="small muted"> · {sessionKind(a) === 'mock' ? 'Thi thử' : 'Luyện tập'} · {fmtDate(a.completedAt)}</span></span>
                <span className="x-score">{a.correct}/{a.questionIds.length}</span>
              </Link></li>
            ))}
          </ul>
        </section>
      )}

      <section className="x-section" aria-labelledby="h-format">
        <div className="x-section-head"><h2 id="h-format">Format đã công bố</h2><Link to={BASE + '/nguon'} className="small">Nguồn & thông báo</Link></div>
        <div className="x-format">
          <div><h3>Vòng 1 — trắc nghiệm trên máy tính</h3><p className="small">Kiến thức chung 60 câu/60 phút; Tiếng Anh 60 câu/60 phút (nếu vị trí yêu cầu, trừ trường hợp được miễn). {OFFICIAL_FORMAT.round1.passRule}</p></div>
          <div><h3>Vòng 2 — nghiệp vụ chuyên ngành</h3><p className="small">{OFFICIAL_FORMAT.round2.forms} Thi viết 180 phút (không kể chép đề); phỏng vấn 30 phút, chuẩn bị tối đa 15 phút. Kết hợp: viết 70%, phỏng vấn 30%, mỗi phần từ 50 điểm.</p></div>
        </div>
        <p className="small muted">{OFFICIAL_FORMAT.unknown}</p>
        <SimLabel />
      </section>

      {!choice && <button className="btn btn-ghost btn-sm" onClick={() => examActions.setProfile('chung')}>Dùng hồ sơ “Ôn chung” và ẩn gợi ý này</button>}
    </div>
  )
}
