import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { actions, useActiveProject } from '../../lib/actions'
import type { Project } from '../../lib/schema'
import { Empty, SaveIndicator, useDocumentTitle } from '../../components/ui'
import { Icon } from '../../components/icons'
import { lessonById } from '../../content'

/** Khung chung cho mọi công cụ: cần hồ sơ đang mở; hiển thị trạng thái lưu. */
export function ToolPage({ title, lessonId, intro, children }: { title: string; lessonId?: string; intro: string; children: (p: Project, update: (r: (p: Project) => void) => void) => ReactNode }) {
  useDocumentTitle(title)
  const project = useActiveProject()
  return (
    <div className="content">
      <nav className="small" aria-label="Breadcrumb"><Link to="/thuc-hanh">Thực hành</Link> / {title}</nav>
      <div className="page-head" style={{ marginTop: 10 }}>
        <div className="eyebrow">Phòng thực hành{lessonId && <> · bài <Link to={`/bai/${lessonId}`}>{lessonById.get(lessonId)!.title}</Link></>}</div>
        <h1>{title}</h1>
        <p className="lede">{intro}</p>
      </div>
      {project ? (
        <>
          <div className="card card-tight spread" style={{ marginBottom: 20 }}>
            <span>Hồ sơ: <b>{project.title}</b>{project.isSample && <span className="badge badge-sim badge-plain" style={{ marginLeft: 8 }}>Mẫu – giả định</span>}</span>
            <span className="row"><SaveIndicator /><Link className="btn btn-sm" to="/thuc-hanh">Đổi hồ sơ</Link><Link className="btn btn-sm" to="/thuc-hanh/ho-so">Xem hồ sơ capstone</Link></span>
          </div>
          {children(project, (r) => actions.updateProject(project.id, r))}
        </>
      ) : (
        <NoProject />
      )}
    </div>
  )
}

export function NoProject() {
  return (
    <Empty icon="film" title="Chưa có hồ sơ sản xuất nào đang mở.">
      <p className="small">Mọi công cụ dùng chung một hồ sơ để bạn không phải nhập lại thông tin.</p>
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="btn btn-primary" onClick={() => actions.createProject('Hồ sơ đầu tiên')}><Icon name="plus" /> Tạo hồ sơ trống</button>
        <button className="btn" onClick={() => actions.createSampleProject()}>Mở hồ sơ mẫu (giả định)</button>
      </div>
    </Empty>
  )
}
