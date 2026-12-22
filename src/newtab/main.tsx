import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { NewTabApp } from '@/newtab/NewTabApp'
import '@/index.css'
import { applyPalette } from '@/shared/palettes'
import { applyUiTheme } from '@/shared/themes'
import { applyWallpaper } from '@/shared/wallpapers'

applyUiTheme('slidecraft')
applyWallpaper('misty-peaks')
applyPalette('misty-peaks', 'fog')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NewTabApp />
  </StrictMode>,
)
