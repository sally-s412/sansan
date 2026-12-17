import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import './styles/tokens.css'
import './styles/app.css'
import { App } from './App'
import { applyTheme } from './lib/prefs'
import { store } from './lib/store'
import { startAutoSync } from './lib/syncRunner'
import { registerPwa } from './lib/pwa'

applyTheme()
void store.init()
startAutoSync()
registerPwa()

// Phát hiện bàn phím ảo (visualViewport) để không che nút trên mobile
if (window.visualViewport) {
  const vv = window.visualViewport
  const onResize = () => document.body.classList.toggle('keyboard-open', window.innerHeight - vv.height > 150)
  vv.addEventListener('resize', onResize)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
