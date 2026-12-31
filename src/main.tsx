import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles/tokens.css'
import './styles/app.css'

try {
  const tema = localStorage.getItem('nuids_tema')
  if (tema === 'gelap') document.documentElement.dataset.theme = 'dark'
  else if (tema === 'terang') document.documentElement.dataset.theme = ''
} catch {
  // preferensi tema tidak tersedia
}

// future flag: perilaku React Router v7 (tanpa peringatan di konsol).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
