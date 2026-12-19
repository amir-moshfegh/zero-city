import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles/index.css'
import { useUi, resolveIsDark } from './store/uiStore'

// اعمال تم روی ریشه سند + به‌روزرسانی meta
function applyTheme() {
  const { theme } = useUi.getState()
  const dark = resolveIsDark(theme)
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', dark ? '#0B131D' : '#F0F6FA')
}
applyTheme()
useUi.subscribe(applyTheme)

// شنونده تغییر تم سیستم در حالت خودکار
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
