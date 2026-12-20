import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { NewTabApp } from '@/newtab/NewTabApp'
import '@/index.css'
import { applyUiTheme } from '@/shared/themes'

applyUiTheme('slidecraft')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NewTabApp />
  </StrictMode>,
)
