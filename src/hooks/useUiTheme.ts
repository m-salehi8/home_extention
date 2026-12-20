import { useEffect } from 'react'
import { applyUiTheme, type UiThemeId } from '@/shared/themes'

export function useUiTheme(themeId: UiThemeId) {
  useEffect(() => {
    applyUiTheme(themeId)
  }, [themeId])
}