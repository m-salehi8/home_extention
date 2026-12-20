import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { PopupApp } from '@/popup/PopupApp'
import '@/index.css'
import { applyUiTheme } from '@/shared/themes'

applyUiTheme('slidecraft')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PopupApp />
  </StrictMode>,
)
