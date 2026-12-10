import { Link } from 'react-router-dom'
import { Empty, useDocumentTitle } from '../components/ui'

export function NotFound() {
  useDocumentTitle('Không tìm thấy')
  return (
    <div className="content reading">
      <h1>Không tìm thấy trang</h1>
      <Empty icon="search" title="Đường dẫn này không tồn tại hoặc đã đổi.">
        <p className="row" style={{ justifyContent: 'center' }}>
          <Link className="btn" to="/">Về Hôm nay</Link>
          <Link className="btn" to="/lo-trinh">Xem lộ trình</Link>
        </p>
      </Empty>
    </div>
  )
}
