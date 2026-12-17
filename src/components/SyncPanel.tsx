import { useEffect, useState } from 'react'
import { sync, useSync } from '../lib/syncRunner'
import { backupJson, download } from '../lib/exporters'
import { store } from '../lib/store'
import { ConfirmDialog, Notice, useToast } from './ui'
import { Icon } from './icons'

const when = (t: number | null) => (t ? new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : 'chưa')

/** Thiết lập đồng bộ bằng mã riêng tư (không tài khoản). */
export function SyncPanel() {
  const v = useSync()
  const toast = useToast()
  const [server, setServer] = useState<'checking' | 'on' | 'off' | 'unreachable'>('checking')
  const [input, setInput] = useState('')
  const [confirmConnect, setConfirmConnect] = useState(false)
  const [confirmOff, setConfirmOff] = useState(false)
  const [showCode, setShowCode] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => { let live = true; void sync.status().then((s) => { if (live) setServer(s) }); return () => { live = false } }, [])

  const backup = () => download(`sansan-sao-luu-${new Date().toISOString().slice(0, 10)}.json`, backupJson(store.get()), 'application/json')
  const copy = async () => { try { await navigator.clipboard.writeText(v.state!.code); toast('Đã sao chép mã.') } catch { setShowCode(true) } }

  if (server === 'checking') return <p className="small muted">Đang kiểm tra máy chủ đồng bộ…</p>
  if (server !== 'on' && !v.state) return <p className="small muted">{server === 'off' ? 'Máy chủ chưa bật đồng bộ. Chủ ứng dụng cần kết nối kho Redis trên Vercel (xem README).' : 'Cần có mạng để thiết lập đồng bộ.'}</p>

  if (!v.state) {
    return (
      <div className="stack">
        <p>Học trên điện thoại, máy tính hay iPad với cùng một tiến độ. Không cần tài khoản: SanSan tạo một <b>mã đồng bộ</b>, bạn nhập mã đó trên máy khác.</p>
        <div className="row">
          <button className="btn btn-primary" disabled={busy} onClick={async () => { setBusy(true); setError(null); await sync.create(); setBusy(false); setShowCode(true) }}><Icon name="refresh" /> Tạo mã đồng bộ</button>
        </div>
        <label className="small" htmlFor="sync-code">Đã có mã từ máy khác?</label>
        <div className="row">
          <input id="sync-code" className="input" style={{ flex: '1 1 240px', fontFamily: 'var(--font-mono)', letterSpacing: '0.05em' }} autoComplete="off" autoCapitalize="characters" spellCheck={false} value={input} onChange={(e) => setInput(e.target.value)} placeholder="XXXXX-XXXXX-XXXXX-XXXXX" />
          <button className="btn" disabled={busy || input.trim().length < 20} onClick={() => setConfirmConnect(true)}>Kết nối</button>
        </div>
        {error && <p className="small" role="alert">{error}</p>}
        <ConfirmDialog open={confirmConnect} title="Lấy dữ liệu từ máy khác?" confirmLabel="Thay bằng dữ liệu đã đồng bộ" danger onCancel={() => setConfirmConnect(false)} onConfirm={async () => { setConfirmConnect(false); setBusy(true); const err = await sync.connect(input); setBusy(false); setError(err); if (!err) toast('Đã kết nối và tải dữ liệu về máy này.') }}>
          <p>Toàn bộ dữ liệu học tập trên máy này sẽ được thay bằng dữ liệu đã đồng bộ từ mã này.</p>
          <button className="btn btn-sm" onClick={backup}><Icon name="download" /> Tải bản sao lưu máy này trước</button>
        </ConfirmDialog>
      </div>
    )
  }

  return (
    <div className="stack">
      {v.phase === 'conflict' && (
        <Notice kind="review">
          <p><b>Cả máy này và máy khác đều có thay đổi chưa gộp.</b> Máy khác đồng bộ lúc {when(v.remoteAt)}. Chọn bản muốn giữ — bản còn lại sẽ bị thay.</p>
          <div className="row">
            <button className="btn btn-sm btn-primary" onClick={() => void sync.resolve('this')}>Giữ dữ liệu máy này</button>
            <button className="btn btn-sm" onClick={() => void sync.resolve('remote')}>Lấy dữ liệu máy khác</button>
            <button className="btn btn-sm btn-ghost" onClick={backup}>Sao lưu máy này</button>
          </div>
        </Notice>
      )}
      <div className="x-sync-code">
        <span className="small muted">Mã đồng bộ</span>
        <code aria-label="Mã đồng bộ">{showCode ? v.state.code : v.state.code.replace(/[0-9A-Z]/g, '•').slice(0, 11) + v.state.code.slice(-6)}</code>
        <div className="row">
          <button className="btn btn-sm" onClick={() => setShowCode((s) => !s)}>{showCode ? 'Ẩn mã' : 'Hiện mã'}</button>
          <button className="btn btn-sm" onClick={copy}><Icon name="copy" /> Sao chép</button>
        </div>
      </div>
      <p className="small muted">Nhập mã này ở <b>Cá nhân → Cài đặt → Đồng bộ</b> trên máy khác. Ai có mã đều xem được dữ liệu học tập của bạn — giữ kín như mật khẩu. Dữ liệu được mã hóa trước khi rời máy; SanSan không đọc được và không khôi phục được mã nếu bạn làm mất.</p>
      <p className="small" role="status">{v.phase === 'syncing' ? 'Đang đồng bộ…' : v.phase === 'error' ? `Chưa đồng bộ được: ${v.message}` : `Đồng bộ gần nhất: ${when(v.state.at)}`}</p>
      <div className="row">
        <button className="btn btn-sm btn-primary" disabled={v.phase === 'syncing'} onClick={() => void sync.now()}><Icon name="refresh" /> Đồng bộ ngay</button>
        <button className="btn btn-sm btn-ghost" onClick={() => setConfirmOff(true)}>Ngắt đồng bộ trên máy này</button>
      </div>
      <ConfirmDialog open={confirmOff} title="Ngắt đồng bộ trên máy này?" confirmLabel="Ngắt đồng bộ" onCancel={() => setConfirmOff(false)} onConfirm={() => { sync.disconnect(); setConfirmOff(false); toast('Đã ngắt đồng bộ. Dữ liệu trên máy này vẫn giữ nguyên.') }}>
        <p>Máy này sẽ quên mã đồng bộ và thôi gửi thay đổi. Dữ liệu trên máy này và trên các máy khác vẫn giữ nguyên. Hãy chắc bạn còn lưu mã nếu muốn kết nối lại.</p>
      </ConfirmDialog>
    </div>
  )
}
