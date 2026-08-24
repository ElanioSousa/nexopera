import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import 'sweetalert2/dist/sweetalert2.min.css'
import App from './App'
import { setupGlobalErrorHandling } from './lib/error-handler'
import { ToastConfig } from './lib/toast-config'

setupGlobalErrorHandling()

const storedTheme = localStorage.getItem('nexopera_theme')
const systemPrefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches ?? false
if (storedTheme === 'light' || (storedTheme !== 'dark' && systemPrefersLight)) {
  document.documentElement.setAttribute('data-theme', 'light')
} else {
  document.documentElement.setAttribute('data-theme', 'dark')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <ToastConfig />
  </StrictMode>,
)
