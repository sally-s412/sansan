import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { BrandMark, Icon, type IconName } from './components/icons'
import { Notice, SaveIndicator, ToastProvider } from './components/ui'
import { SearchDialog } from './components/SearchDialog'
import { BRAND } from './config/brand'
import { store } from './lib/store'
import { useSyncExternalStore } from 'react'
import { TodayPage } from './pages/Today'
import { NotFound } from './pages/NotFound'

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
const SettingsPage = lazy(() => import('./pages/Settings').then((m) => ({ default: m.SettingsPage })))

const NAV: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: '/', label: 'Hôm nay', icon: 'today', end: true },
  { to: '/lo-trinh', label: 'Lộ trình', icon: 'path' },
  { to: '/toa-soan', label: 'Tòa soạn', icon: 'newsroom' },
  { to: '/thuc-hanh', label: 'Thực hành', icon: 'practice' },
  { to: '/on-thi', label: 'Ôn thi', icon: 'list' },
  { to: '/so-tay', label: 'Sổ tay', icon: 'notebook' },
]

export function App() {
  const [searchOpen, setSearchOpen] = useState(false)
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
      <div className="shell">
        <aside className="sidebar" aria-label="Điều hướng chính">
          <Link to="/" className="brand">
            <BrandMark />
            <span>
              <span className="brand-name">{BRAND.name}</span>
              <br />
              <span className="brand-sub">Journalism &amp; Broadcast Studio</span>
            </span>
          </Link>
          <button className="search-trigger" onClick={() => setSearchOpen(true)}>
            <Icon name="search" /> Tìm bài, thuật ngữ… <kbd>Ctrl K</kbd>
          </button>
          <nav className="nav">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end}>
                <Icon name={n.icon} /> {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="sidebar-foot">
            <nav className="nav">
              <NavLink to="/cai-dat"><Icon name="settings" /> Cài đặt &amp; dữ liệu</NavLink>
            </nav>
            <div style={{ padding: '4px 12px' }}><SaveIndicator /></div>
          </div>
        </aside>

        <header className="topbar">
          <Link to="/" className="brand" aria-label={BRAND.fullName}><BrandMark /><span className="brand-name">{BRAND.name}</span></Link>
          <button className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="Tìm kiếm"><Icon name="search" /></button>
          <Link className="icon-btn" to="/cai-dat" aria-label="Cài đặt và dữ liệu"><Icon name="settings" /></Link>
        </header>

        <main id="main" className="main" tabIndex={-1}>
          {warning && <div style={{ marginBottom: 16 }}><Notice kind="review">{warning}</Notice></div>}
          {loading ? (
            <p className="muted" role="status">Đang mở dữ liệu học tập…</p>
          ) : (
            <Suspense fallback={<p className="muted" role="status">Đang tải trang…</p>}>
            <Routes>
              <Route path="/" element={<TodayPage />} />
              <Route path="/bat-dau" element={<OnboardingPage />} />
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
              <Route path="/cai-dat" element={<SettingsPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          )}
        </main>

        <nav className="bottom-nav" aria-label="Điều hướng chính">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}>
              <Icon name={n.icon} />
              {n.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </ToastProvider>
  )
}
