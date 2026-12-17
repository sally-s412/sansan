import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon, type IconName } from '../components/icons'
import { Notice, SaveIndicator, useDocumentTitle, useToast } from '../components/ui'
import { InstallGuide } from '../components/pwa'
import { useData, store } from '../lib/store'
import { backupJson, download } from '../lib/exporters'
import { offlineReadiness, requestPersist, isStandalone, usePwa } from '../lib/pwa'
import { profileById } from '../content/exam/profiles'
import { useSync } from '../lib/syncRunner'

const backupNow = () => download(`sansan-sao-luu-${new Date().toISOString().slice(0, 10)}.json`, backupJson(store.get()), 'application/json')

/** Cá nhân: sổ tay, lịch sử, câu đã lưu, cài app, sao lưu và cài đặt. */
export function MePage() {
  useDocumentTitle('Cá nhân')
  const toast = useToast()
  const d = useData((x) => x)
  const prep = d.examPrep
  const sv = useSync()
  const items: { to: string; icon: IconName; title: string; sub: string }[] = [
    { to: '/cai-dat#dong-bo', icon: 'refresh', title: 'Đồng bộ thiết bị', sub: sv.state ? (sv.phase === 'conflict' ? 'Cần chọn bản dữ liệu muốn giữ' : sv.phase === 'error' ? 'Chưa đồng bộ được — mở để xem' : 'Đang bật · học tiếp trên máy khác bằng mã đồng bộ') : 'Chưa bật · dùng một mã để học trên nhiều máy' },
    { to: '/so-tay', icon: 'notebook', title: 'Sổ tay', sub: `${d.notes.length} ghi chú · ${d.bookmarks.length} mục đã lưu · thuật ngữ, bài làm, nguồn` },
    { to: '/on-thi/lich-su', icon: 'history', title: 'Lịch sử làm bài', sub: `${prep?.attempts.length ?? 0} lần luyện/thi thử` },
    { to: '/on-thi/on-lai', icon: 'bookmark', title: 'Câu hỏi đã lưu & câu sai', sub: `${prep?.saved.length ?? 0} câu đã lưu` },
    { to: '/on-thi/vong-2', icon: 'edit', title: 'Bài viết vòng 2', sub: `${Object.values(prep?.writing ?? {}).filter((w) => w.submittedAt).length} bài đã nộp` },
    { to: '/on-thi/ho-so', icon: 'role', title: 'Hồ sơ ôn thi', sub: profileById(prep?.profile?.id).position },
    { to: '/ca-nhan/cai-app', icon: 'phone', title: 'Cài app & dùng ngoại tuyến', sub: isStandalone() ? 'Đang chạy như ứng dụng' : 'Thêm SanSan vào màn hình chính' },
    { to: '/cai-dat', icon: 'settings', title: 'Cài đặt, sao lưu & khôi phục', sub: 'Giao diện, dữ liệu, xóa dữ liệu' },
  ]
  return (
    <div className="content reading">
      <div className="page-head"><h1>Không gian của bạn</h1><p className="lede">{sv.state ? "Dữ liệu được lưu trên máy này và đồng bộ bằng mã riêng của bạn." : "Dữ liệu đang lưu trên máy này. Bật đồng bộ để học tiếp trên máy khác."}</p></div>
      <ul className="x-menu">
        {items.map((i) => <li key={i.to}><Link to={i.to}><Icon name={i.icon} /><span><b>{i.title}</b><span className="small muted">{i.sub}</span></span><Icon name="arrowRight" /></Link></li>)}
      </ul>
      <section className="card stack section">
        <div className="spread"><h2 style={{ fontSize: '1.1rem', margin: 0 }}>Sao lưu nhanh</h2><SaveIndicator /></div>
        <p className="small muted">Tệp sao lưu gồm ghi chú, tiến độ bài học, hồ sơ, lịch sử thi thử, câu đã lưu, bài viết vòng 2 và phỏng vấn.</p>
        <div className="row"><button className="btn btn-primary" onClick={() => { backupNow(); toast('Đã tạo tệp sao lưu.') }}><Icon name="download" /> Sao lưu (.json)</button><Link className="btn" to="/cai-dat">Khôi phục từ tệp</Link></div>
      </section>
    </div>
  )
}

export function InstallPage() {
  useDocumentTitle('Cài app & ngoại tuyến')
  const { online, swActive } = usePwa()
  const [ready, setReady] = useState<Awaited<ReturnType<typeof offlineReadiness>> | null>(null)
  const [persist, setPersist] = useState<boolean | null>(null)
  useEffect(() => { void offlineReadiness().then(setReady) }, [swActive])
  return (
    <div className="content reading">
      <div className="page-head"><Link to="/ca-nhan" className="x-back"><Icon name="arrowLeft" /> Cá nhân</Link><div className="eyebrow">Ứng dụng</div><h1>Cài SanSan lên iPhone</h1><p className="lede">SanSan là ứng dụng web (PWA): cài từ trình duyệt, mở toàn màn hình như app và dùng được khi không có mạng sau lần tải đầu.</p></div>
      <section className="card stack"><h2 style={{ fontSize: '1.1rem' }}>Cách cài</h2><InstallGuide /></section>

      <section className="card stack section">
        <h2 style={{ fontSize: '1.1rem' }}>Sẵn sàng ngoại tuyến</h2>
        <ul className="x-checklist">
          <li className={online ? 'is-ok' : ''}><Icon name={online ? 'check' : 'wifiOff'} /> {online ? 'Đang có mạng' : 'Đang ngoại tuyến'}</li>
          <li className={ready?.controlled ? 'is-ok' : ''}><Icon name={ready?.controlled ? 'check' : 'info'} /> {ready?.controlled ? 'Service worker đang hoạt động' : 'Service worker chưa điều khiển trang (mở lại app một lần khi có mạng)'}</li>
          <li className={ready && ready.cached > 0 ? 'is-ok' : ''}><Icon name={ready && ready.cached > 0 ? 'check' : 'info'} /> {ready ? `${ready.cached} tệp trong bộ nhớ đệm` : 'Đang kiểm tra…'}</li>
          <li className={ready?.persisted ? 'is-ok' : ''}><Icon name={ready?.persisted ? 'check' : 'info'} /> Lưu trữ bền vững: {ready?.persisted == null ? 'trình duyệt không cho biết' : ready.persisted ? 'đã bật' : 'chưa bật'}{ready?.estimate ? ` · đang dùng ${ready.estimate}` : ''}</li>
        </ul>
        {!ready?.persisted && <button className="btn btn-sm" onClick={() => void requestPersist().then((ok) => { setPersist(ok); void offlineReadiness().then(setReady) })}>Xin lưu trữ bền vững</button>}
        {persist === false && <p className="small muted">Trình duyệt chưa đồng ý. Trên iPhone, cài app lên màn hình chính thường giúp dữ liệu ít bị dọn hơn — nhưng vẫn nên sao lưu.</p>}
        <p className="small muted">Khi ngoại tuyến: học theo chủ đề, thi thử (đồng hồ chạy theo hạn nộp cố định), viết bài, phỏng vấn đều hoạt động. Liên kết tới văn bản gốc cần có mạng.</p>
      </section>

      <section className="card stack section">
        <h2 style={{ fontSize: '1.1rem' }}>Sao lưu &amp; chuyển dữ liệu</h2>
        <Notice kind="review"><p><b>Safari và app trên màn hình chính có thể dùng kho dữ liệu riêng.</b> Nếu bạn đã học trong Safari trước khi cài app, hãy: (1) trong Safari mở Cá nhân → Sao lưu (.json) và lưu vào Tệp; (2) mở app từ màn hình chính → Cài đặt → Khôi phục từ tệp.</p></Notice>
        <ol className="steps">
          <li>Sao lưu định kỳ (ví dụ sau mỗi buổi thi thử). Tệp .json lưu được trong ứng dụng Tệp, iCloud Drive hoặc gửi cho chính mình.</li>
          <li>Khôi phục sẽ <b>thay thế</b> toàn bộ dữ liệu hiện có trên thiết bị đó — SanSan hỏi xác nhận trước khi ghi.</li>
          <li>Không có đồng bộ đám mây hay tài khoản. Xóa app/dữ liệu website sẽ xóa dữ liệu học tập.</li>
          <li>Bản sao lưu từ phiên bản SanSan trước vẫn khôi phục được.</li>
        </ol>
        <div className="row"><button className="btn btn-primary" onClick={backupNow}><Icon name="download" /> Sao lưu ngay</button><Link className="btn" to="/cai-dat">Khôi phục</Link></div>
      </section>
    </div>
  )
}
