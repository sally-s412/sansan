import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { BrandMark, Icon, type IconName } from './components/icons'
import { Notice, SaveIndicator, ToastProvider } from './components/ui'
import { SearchDialog } from './components/SearchDialog'
import { BRAND } from './config/brand'
import { store } from './lib/store'
import { useSyncExternalStore } from 'react'
import { TodayPage } from './pages/Today'
import { NotFound } from './pages/NotFound'
import { OfflineBadge, UpdateBanner } from './components/pwa'

// Tải theo trang để giảm dung lượng lần mở đầu
const OnboardingPage = lazy(() => import('./pages/Onboarding').then((m) => ({ default: m.OnboardingPage })))
const PathPage = lazy(() => import('./pages/Path').then((m) => ({ default: m.PathPage })))
const ModulePage = lazy(() => import('./pages/Path').then((m) => ({ default: m.ModulePage })))
const LessonPage = lazy(() => import('./pages/Lesson').then((m) => ({ default: m.LessonPage })))
const NewsroomPage = lazy(() => import('./pages/Newsroom').then((m) => ({ default: m.NewsroomPage })))
const RolePage = lazy(() => import('./pages/Newsroom').then((m) => ({ default: m.RolePage })))
const PracticeHome = lazy(() => import('./pages/practice/PracticeHome').then((m) => ({ default: m.PracticeHome })))
const PitchTool = lazy(() => import('./pages/practice/PitchTool').then((m) => ({ default: m.PitchTool })))
const VerificationTool = lazy(() => import('./pages/practice/VerificationTool').then((m) => ({ default: m.VerificationTool })))
const InterviewTool = lazy(() => import('./pages/practice/InterviewTool').then((m) => ({ default: m.InterviewTool })))
const ScriptTool = lazy(() => import('./pages/practice/ScriptTool').then((m) => ({ default: m.ScriptTool })))
const RundownTool = lazy(() => import('./pages/practice/RundownTool').then((m) => ({ default: m.RundownTool })))
const PlanTool = lazy(() => import('./pages/practice/PlanTool').then((m) => ({ default: m.PlanTool })))
const CapstonePage = lazy(() => import('./pages/practice/Capstone').then((m) => ({ default: m.CapstonePage })))
const ScenarioPage = lazy(() => import('./pages/practice/Scenario').then((m) => ({ default: m.ScenarioPage })))
const NotebookPage = lazy(() => import('./pages/Notebook').then((m) => ({ default: m.NotebookPage })))
const ExamPrepPage = lazy(() => import('./pages/ExamPrep').then((m) => ({ default: m.ExamPrepPage })))
const AcademyPage = lazy(() => import('./pages/Academy').then((m) => ({ default: m.AcademyPage })))
const MePage = lazy(() => import('./pages/Me').then((m) => ({ default: m.MePage })))
const InstallPage = lazy(() => import('./pages/Me').then((m) => ({ default: m.InstallPage })))
const SettingsPage = lazy(() => import('./pages/Settings').then((m) => ({ default: m.SettingsPage })))

/** Kiến trúc thông tin 5 điểm. Route cũ giữ nguyên và được gán vào nhóm tương ứng. */
const NAV: { to: string; label: string; icon: IconName; match: (p: string) => boolean }[] = [
  { to: '/', label: 'Trang chủ', icon: 'home', match: (p) => p === '/' || p === '/bat-dau' },
  { to: '/hoc-vien', label: 'Học viện', icon: 'academy', match: (p) => /^\/(hoc-vien|lo-trinh|bai|toa-soan)(\/|$)/.test(p) },
  { to: '/on-thi', label: 'Ôn thi', icon: 'exam', match: (p) => /^\/on-thi(\/|$)/.test(p) },
  { to: '/thuc-hanh', label: 'Studio', icon: 'studio', match: (p) => /^\/thuc-hanh(\/|$)/.test(p) },
  { to: '/ca-nhan', label: 'Cá nhân', icon: 'user', match: (p) => /^\/(ca-nhan|so-tay|cai-dat)(\/|$)/.test(p) },
]
const SIDEBAR_KEY = 'sansan.sidebar'
const readCollapsed = () => { try { return localStorage.getItem(SIDEBAR_KEY) === 'collapsed' } catch { return false } }

function NavItems({ path, className }: { path: string; className?: string }) {
  return <>{NAV.map((n) => {
    const active = n.match(path)
    return <Link key={n.to} to={n.to} className={className} aria-current={active ? 'page' : undefined} title={n.label}><Icon name={n.icon} /> <span className="nav-label">{n.label}</span></Link>
  })}</>
}

export function App() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const toggleSidebar = () => setCollapsed((c) => { try { localStorage.setItem(SIDEBAR_KEY, c ? 'open' : 'collapsed') } catch { /* */ } return !c })
  const loc = useLocation()
  const warning = useSyncExternalStore(store.subscribe, store.warning)
  const loading = useSyncExternalStore(store.subscribe, () => store.status().state === 'loading')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      } else if (e.key === '/' && !/input|textarea|select/i.test((e.target as HTMLElement)?.tagName ?? '') && !(e.target as HTMLElement)?.isContentEditable) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const firstNav = useRef(true)
  // Đổi trang: cuộn lên đầu, đưa focus vào nội dung chính cho trình đọc màn hình
  useEffect(() => {
    if (loc.hash) {
      // Chờ trang render rồi cuộn tới neo (#id)
      const id = decodeURIComponent(loc.hash.slice(1))
      const t = setTimeout(() => document.getElementById(id)?.scrollIntoView(), 60)
      return () => clearTimeout(t)
    }
    window.scrollTo(0, 0)
    // Lần tải đầu giữ focus tự nhiên để phím Tab đầu tiên tới liên kết "Bỏ qua tới nội dung"
    if (firstNav.current) { firstNav.current = false; return }
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [loc.pathname, loc.hash])

  return (
    <ToastProvider>
      <a className="skip-link" href="#main">Bỏ qua tới nội dung</a>
      <div className={`shell${collapsed ? ' is-collapsed' : ''}`}>
        <aside className="sidebar" aria-label="Điều hướng chính">
          <div className="sidebar-top">
            <Link to="/" className="brand" aria-label={BRAND.fullName}>
              <BrandMark />
              <span className="brand-text">
                <span className="brand-name">{BRAND.name}</span>
                <span className="brand-sub">Journalism &amp; Broadcast Studio</span>
              </span>
            </Link>
          </div>
          <button className="search-trigger" onClick={() => setSearchOpen(true)} aria-label="Tìm kiếm (Ctrl K)">
            <Icon name="search" /> <span className="nav-label">Tìm kiếm</span> <kbd>Ctrl K</kbd>
          </button>
          <nav className="nav"><NavItems path={loc.pathname} /></nav>
          <div className="sidebar-foot">
            <div className="sidebar-status"><SaveIndicator /><OfflineBadge /></div>
            <button className="nav-toggle" onClick={toggleSidebar} aria-expanded={!collapsed} aria-label={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}>
              <Icon name="sidebar" /> <span className="nav-label">Thu gọn</span>
            </button>
          </div>
        </aside>

        <header className="topbar">
          <Link to="/" className="brand" aria-label={BRAND.fullName}><BrandMark /><span className="brand-name">{NAV.find((n) => n.match(loc.pathname))?.label ?? BRAND.name}</span></Link>
          <OfflineBadge />
          <button className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="Tìm kiếm"><Icon name="search" /></button>
        </header>

        <main id="main" className="main" tabIndex={-1}>
          <UpdateBanner />
          {warning && <div style={{ marginBottom: 16 }}><Notice kind="review">{warning}</Notice></div>}
          {loading ? (
            <p className="muted" role="status">Đang mở dữ liệu học tập…</p>
          ) : (
            <Suspense fallback={<p className="muted" role="status">Đang tải trang…</p>}>
            <Routes>
              <Route path="/" element={<TodayPage />} />
              <Route path="/bat-dau" element={<OnboardingPage />} />
              <Route path="/hoc-vien" element={<AcademyPage />} />
              <Route path="/lo-trinh" element={<PathPage />} />
              <Route path="/lo-trinh/:moduleId" element={<ModulePage />} />
              <Route path="/bai/:lessonId" element={<LessonPage />} />
              <Route path="/toa-soan" element={<NewsroomPage />} />
              <Route path="/toa-soan/vai-tro/:roleId" element={<RolePage />} />
              <Route path="/thuc-hanh" element={<PracticeHome />} />
              <Route path="/thuc-hanh/pitch" element={<PitchTool />} />
              <Route path="/thuc-hanh/xac-minh" element={<VerificationTool />} />
              <Route path="/thuc-hanh/phong-van" element={<InterviewTool />} />
              <Route path="/thuc-hanh/kich-ban" element={<ScriptTool />} />
              <Route path="/thuc-hanh/rundown" element={<RundownTool />} />
              <Route path="/thuc-hanh/ke-hoach" element={<PlanTool />} />
              <Route path="/thuc-hanh/ho-so" element={<CapstonePage />} />
              <Route path="/thuc-hanh/tinh-huong/:scenarioId" element={<ScenarioPage />} />
              <Route path="/so-tay" element={<NotebookPage />} />
              <Route path="/so-tay/:tab" element={<NotebookPage />} />
              <Route path="/on-thi/*" element={<ExamPrepPage />} />
              <Route path="/ca-nhan" element={<MePage />} />
              <Route path="/ca-nhan/cai-app" element={<InstallPage />} />
              <Route path="/ca-nhan/so-tay" element={<Navigate to="/so-tay" replace />} />
              <Route path="/cai-dat" element={<SettingsPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          )}
        </main>

        <nav className="bottom-nav" aria-label="Điều hướng chính">
          <NavItems path={loc.pathname} />
        </nav>
      </div>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </ToastProvider>
  )
}
