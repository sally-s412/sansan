import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDocumentTitle, useToast } from '../../components/ui'
import { PROFILES, OFFICIAL_FORMAT, TRACK_LABEL, noticeOf, DEFAULT_PROFILE_ID } from '../../content/exam/profiles'
import { examActions } from '../../lib/examActions'
import { BASE, PageHead, useProfile } from './shared'

export function ProfilePage() {
  useDocumentTitle('Hồ sơ ôn thi')
  const nav = useNavigate()
  const toast = useToast()
  const { choice } = useProfile()
  const [id, setId] = useState(choice?.id ?? DEFAULT_PROFILE_ID)
  const [date, setDate] = useState(choice?.examDate ?? '')
  const [exempt, setExempt] = useState(choice?.englishExempt === true)
  const groups = [['VTC', 'VTC News — Thông báo 43-TB/VTC News'], ['VOV', 'Đài Tiếng nói Việt Nam — Kế hoạch 26-KH/TNVN'], ['CHUNG', 'Khác']] as const

  const save = () => {
    examActions.setProfile(id, { examDate: date || null, englishExempt: exempt ? true : null })
    toast('Đã lưu hồ sơ ôn thi.')
    nav(BASE)
  }

  return (
    <div className="x-page x-narrow">
      <PageHead title="Hồ sơ ôn thi" back={{ to: BASE, label: 'Ôn thi' }} lede="Chọn cơ quan và vị trí để SanSan gợi ý chủ đề và đề vòng 2 phù hợp. Lựa chọn này không thay thế việc kiểm tra điều kiện dự tuyển với Hội đồng." />
      <form className="stack" onSubmit={(e) => { e.preventDefault(); save() }}>
        {groups.map(([agency, label]) => (
          <fieldset key={agency} className="x-fieldset">
            <legend>{label}</legend>
            {PROFILES.filter((p) => p.agency === agency).map((p) => (
              <label key={p.id} className={`x-choice${id === p.id ? ' is-on' : ''}`}>
                <input type="radio" name="profile" value={p.id} checked={id === p.id} onChange={() => setId(p.id)} />
                <span>
                  <b>{p.position}</b>
                  <span className="small muted"> · Vòng 2: {p.round2Available ? TRACK_LABEL[p.track] : 'chỉ hỗ trợ vòng 1'}</span>
                  {id === p.id && <span className="small x-choice-note">{p.round2Note}{noticeOf(p) ? ` Nhận hồ sơ: ${noticeOf(p)!.filingWindow}.` : ''}</span>}
                </span>
              </label>
            ))}
          </fieldset>
        ))}

        <fieldset className="x-fieldset">
          <legend>Ngày thi (nếu đã có thông báo)</legend>
          <div className="row">
            <input className="input" style={{ maxWidth: 220 }} type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Ngày thi" />
            {date && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDate('')}>Xóa — chưa xác định</button>}
          </div>
          <p className="hint">Để trống nếu chưa có lịch thi chính thức. SanSan không tự suy ra ngày thi.</p>
        </fieldset>

        <fieldset className="x-fieldset">
          <legend>Miễn thi tiếng Anh</legend>
          <label className="check"><input type="checkbox" checked={exempt} onChange={(e) => setExempt(e.target.checked)} /><span>Tôi đã được xác nhận thuộc diện miễn thi ngoại ngữ theo thông báo.</span></label>
          <p className="hint">{OFFICIAL_FORMAT.englishExemption} Mặc định SanSan vẫn cho luyện tiếng Anh; khi đánh dấu miễn, mô phỏng vòng 1 chỉ tính phần Kiến thức chung.</p>
        </fieldset>

        <div className="row"><button className="btn btn-primary" type="submit">Lưu hồ sơ</button><button type="button" className="btn btn-ghost" onClick={() => nav(BASE)}>Hủy</button></div>
      </form>
    </div>
  )
}
