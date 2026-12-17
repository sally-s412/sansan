import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { BRAND } from '../config/brand'
import { LESSONS, learnableLessons, readyLessons } from '../content'
import { MODULES } from '../content/modules'
import { SOURCES } from '../content/sources'
import { actions } from '../lib/actions'
import { backupJson, download } from '../lib/exporters'
import { setTheme, useTheme, type ThemePref } from '../lib/prefs'
import { getGradeToken, gradeStatus, setGradeToken } from '../lib/aiGrade'
import { SyncPanel } from '../components/SyncPanel'
import { parseBackup, SCHEMA_VERSION } from '../lib/schema'
import { store } from '../lib/store'
import { ConfirmDialog, Notice, SaveIndicator, useDocumentTitle, useToast } from '../components/ui'
import { Icon } from '../components/icons'
import type { AppData } from '../lib/schema'

export function SettingsPage() {
  useDocumentTitle('Cài đặt & dữ liệu')
  const theme = useTheme()
  const toast = useToast()
  const backend = useSyncExternalStore(store.subscribe, store.backendKind)
  const fileRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<AppData | null>(null)
  const [errors, setErrors] = useState<string[] | null>(null)
  const [resetOpen, setResetOpen] = useState(false)
  const [gradeToken, setTokenInput] = useState(getGradeToken)
  const [aiStatus, setAiStatus] = useState<string | null>(null)
  useEffect(() => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView() }, [])

  const onFile = async (f: File | undefined) => {
    setErrors(null)
    if (!f) return
    if (f.size > 20 * 1024 * 1024) return setErrors(['Tệp lớn hơn 20 MB.'])
    const r = parseBackup(await f.text())
    if (!r.ok) return setErrors(r.errors)
    setPending(r.data)
  }

  return (
    <div className="content reading">
      <div className="page-head">
        <div className="eyebrow">Cài đặt</div>
        <h1>Cài đặt &amp; dữ liệu</h1>
      </div>

      <section className="card stack">
        <h2 style={{ fontSize: '1.15rem' }}>Giao diện</h2>
        <div className="seg" role="group" aria-label="Chủ đề màu">
          {([['system', 'Theo hệ thống'], ['light', 'Sáng'], ['dark', 'Tối']] as [ThemePref, string][]).map(([v, l]) => (
            <button key={v} aria-pressed={theme === v} onClick={() => setTheme(v)}><Icon name={v === 'dark' ? 'moon' : 'sun'} size={16} /> {l}</button>
          ))}
        </div>
        <p className="small muted">Tùy chọn giao diện lưu trong localStorage. Hiệu ứng chuyển động tự tắt nếu hệ điều hành bật “giảm chuyển động”.</p>
      </section>

      <section className="card stack section" id="dong-bo">
        <h2 style={{ fontSize: '1.15rem' }}>Đồng bộ giữa các thiết bị</h2>
        <SyncPanel />
      </section>

      <section className="card stack section">
        <h2 style={{ fontSize: '1.15rem' }}>Dữ liệu học tập</h2>
        <Notice kind="info">
          <p>Ghi chú, bài làm, hồ sơ và tiến độ được lưu <b>trên trình duyệt này</b> (IndexedDB). Nếu bật đồng bộ ở trên, một bản đã mã hóa được gửi lên máy chủ để các máy khác tải về. Vẫn nên sao lưu định kỳ — SanSan không cam kết lưu trữ vĩnh viễn.</p>
        </Notice>
        <p className="small">Nơi lưu hiện tại: <b>{backend === 'indexeddb' ? 'IndexedDB của trình duyệt' : backend === 'memory' ? 'Bộ nhớ tạm (sẽ mất khi đóng tab)' : '…'}</b> · <SaveIndicator /> · phiên bản dữ liệu {SCHEMA_VERSION}</p>
        <div className="row">
          <button className="btn btn-primary" onClick={() => { download(`sansan-sao-luu-${new Date().toISOString().slice(0, 10)}.json`, backupJson(store.get()), 'application/json'); toast('Đã tạo tệp sao lưu.') }}><Icon name="download" /> Sao lưu (.json)</button>
          <button className="btn" onClick={() => fileRef.current?.click()}><Icon name="upload" /> Khôi phục từ tệp</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = '' }} />
        </div>
        {errors && (
          <Notice kind="danger">
            <p><b>Tệp không hợp lệ — không có gì bị thay đổi.</b></p>
            <ul className="small">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
          </Notice>
        )}
        <hr className="divider" />
        <div>
          <button className="btn btn-danger" onClick={() => setResetOpen(true)}><Icon name="trash" /> Xóa toàn bộ dữ liệu học tập</button>
        </div>
      </section>

      <section className="card stack section">
        <h2 style={{ fontSize: '1.15rem' }}>Chấm thử bài viết bằng AI (tùy chọn)</h2>
        <p className="small">Tính năng chỉ chạy khi chủ ứng dụng đã bật trên máy chủ và đưa bạn <b>mã truy cập</b>. Khóa API nằm ở máy chủ, không bao giờ ở trình duyệt. Mỗi lần chấm đều hỏi bạn đồng ý trước khi gửi bài.</p>
        <label className="small" htmlFor="grade-token">Mã truy cập chấm AI</label>
        <div className="row">
          <input id="grade-token" className="input" type="password" autoComplete="off" value={gradeToken} onChange={(e) => setTokenInput(e.target.value)} placeholder="Dán mã do chủ ứng dụng cung cấp" />
          <button className="btn" aria-label="Lưu mã truy cập" onClick={() => { setGradeToken(gradeToken); toast(gradeToken.trim() ? 'Đã lưu mã trên thiết bị này.' : 'Đã xóa mã.') }}>Lưu</button>
          <button className="btn btn-ghost" onClick={() => { setAiStatus('Đang kiểm tra…'); void gradeStatus().then((s) => setAiStatus(s === 'on' ? 'Máy chủ đã bật chấm AI.' : s === 'off' ? 'Máy chủ chưa bật chấm AI.' : 'Không kết nối được máy chủ chấm (cần mạng).')) }}>Kiểm tra máy chủ</button>
        </div>
        {aiStatus && <p className="small muted" role="status">{aiStatus}</p>}
      </section>

      <section className="card stack section">
        <h2 style={{ fontSize: '1.15rem' }}>Về {BRAND.fullName}</h2>
        <p>{BRAND.tagline}. {BRAND.disclaimer}</p>
        <ul className="small">
          <li>{MODULES.length} học phần trong bản đồ; {learnableLessons().length}/{LESSONS.length} bài có nội dung để học; <b>{readyLessons().length}</b> bài đã đối chiếu nguồn.</li>
          <li>{SOURCES.length} nguồn trong sổ đăng ký; {SOURCES.filter((s) => s.accessStatus === 'verified').length} nguồn đã đọc được ở đợt xây dựng này.</li>
          <li>Không dùng AI để học các nội dung cốt lõi; app không yêu cầu API key. Chấm thử bằng AI là tùy chọn, tắt mặc định.</li>
          <li>Logo, tên trường/đài/hãng tin chỉ xuất hiện dưới dạng tên nguồn được dẫn link, không hàm ý hợp tác.</li>
        </ul>
      </section>

      <ConfirmDialog open={!!pending} title="Khôi phục từ bản sao lưu?" confirmLabel="Thay thế dữ liệu hiện tại" danger onCancel={() => setPending(null)} onConfirm={() => { store.replace(pending!); setPending(null); toast('Đã khôi phục dữ liệu.') }}>
        {pending && <p>Bản sao lưu có {pending.projects.length} hồ sơ, {pending.notes.length} ghi chú, {Object.keys(pending.progress).length} bài có tiến độ. Toàn bộ dữ liệu hiện tại sẽ bị thay thế. Nên sao lưu dữ liệu hiện tại trước.</p>}
      </ConfirmDialog>
      <ConfirmDialog open={resetOpen} title="Xóa toàn bộ dữ liệu học tập?" confirmLabel="Xóa hết" danger onCancel={() => setResetOpen(false)} onConfirm={() => { actions.resetAll(); setResetOpen(false); toast('Đã xóa dữ liệu học tập.') }}>
        <p>Tiến độ, ghi chú, bài làm, hồ sơ và lịch sử tình huống sẽ bị xóa khỏi trình duyệt này. Không thể hoàn tác.</p>
      </ConfirmDialog>
    </div>
  )
}
