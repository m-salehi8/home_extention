import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { PopupApp } from '@/popup/PopupApp'
import '@/index.css'
import { applyPalette } from '@/shared/palettes'
import { applyUiTheme } from '@/shared/themes'

applyUiTheme('slidecraft')
applyPalette('misty-peaks', 'fog')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PopupApp />
  </StrictMode>,
)
