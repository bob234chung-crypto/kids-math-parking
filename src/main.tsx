import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { validateAllQuestions } from './data/loadQuestions'

// 開發模式（npm run dev）先檢查題目，正式版唔會檢查
if (import.meta.env.DEV) {
  validateAllQuestions()
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
