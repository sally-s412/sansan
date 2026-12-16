import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from './icons'
import { applyUpdate, inTimedWork, isStandalone, platform, promptInstall, usePwa } from '../lib/pwa'
import { store } from '../lib/store'

/** Thông báo bản mới — chỉ hiện khi không có bài thi/bài viết đang tính giờ. */
export function UpdateBanner() {
  const { updateReady } = usePwa()
  const busy = useSyncExternalStore(store.subscribe, inTimedWork)
  const [later, setLater] = useState(false)
  if (!updateReady || busy || later) return null
  return (
    <div className="update-banner" role="status">
      <Icon name="refresh" />
      <span><b>Có phiên bản mới.</b> Dữ liệu đã lưu sẽ được giữ nguyên.</span>
      <button className="btn btn-sm btn-primary" onClick={() => void applyUpdate()}>Cập nhật</button>
      <button className="btn btn-sm btn-ghost" onClick={() => setLater(true)}>Để sau</button>
    </div>
  )
}

export function OfflineBadge() {
  const { online } = usePwa()
  if (online) return null
  return <span className="offline-badge" role="status"><Icon name="wifiOff" /> Ngoại tuyến</span>
}

/** Hướng dẫn cài app: iOS (Safari → Chia sẻ → Thêm vào MH chính), Android (nút cài), ẩn khi đã chạy standalone. */
export function InstallGuide({ compact = false }: { compact?: boolean }) {
  const { installEvent, installed } = usePwa()
  const [standalone, setStandalone] = useState(isStandalone)
  useEffect(() => {
    const mq = window.matchMedia?.('(display-mode: standalone)')
    const on = () => setStandalone(isStandalone())
    mq?.addEventListener?.('change', on)
    return () => mq?.removeEventListener?.('change', on)
  }, [])
  const os = platform()
  if (standalone || installed) {
    return compact ? null : <div className="notice notice-ok"><Icon name="check" /><div><p><b>SanSan đang chạy như ứng dụng độc lập.</b></p><p className="small">Dữ liệu trong app cài trên màn hình chính có thể tách biệt với dữ liệu trong Safari. Hãy dùng “Sao lưu” trong Cá nhân để chuyển dữ liệu.</p></div></div>
  }
  if (compact) {
    return (
      <Link to="/ca-nhan/cai-app" className="install-chip"><Icon name="phone" /> Cài SanSan lên màn hình chính</Link>
    )
  }
  return (
    <div className="stack">
      {installEvent && <button className="btn btn-primary" onClick={() => void promptInstall()}><Icon name="download" /> Cài SanSan</button>}
      {(os === 'ios' || os === 'other') && (
        <ol className="steps">
          <li><b>Mở SanSan bằng Safari</b> trên iPhone/iPad (Chrome hay ứng dụng khác trên iOS có thể không có tùy chọn này).</li>
          <li>Chạm nút <b>Chia sẻ</b> <Icon name="share" size={16} /> ở thanh công cụ.</li>
          <li>Cuộn xuống, chọn <b>Thêm vào MH chính</b> (Add to Home Screen). Nếu bật “Mở dưới dạng ứng dụng web” thì giữ bật.</li>
          <li>Chạm <b>Thêm</b>. Mở SanSan từ biểu tượng trên màn hình chính.</li>
        </ol>
      )}
      {os === 'android' && !installEvent && (
        <ol className="steps">
          <li>Mở SanSan bằng Chrome.</li>
          <li>Chạm menu <b>⋮</b> → <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</li>
        </ol>
      )}
      <p className="small muted">Lần mở đầu cần có mạng để tải app. Sau đó các trang đã tải, bộ câu hỏi và đề thi dùng được khi ngoại tuyến. Chưa xác nhận trên thiết bị iOS thật trong đợt phát triển này.</p>
    </div>
  )
}
