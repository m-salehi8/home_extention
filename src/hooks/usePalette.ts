import { useEffect } from 'react'
import { applyPalette } from '@/shared/palettes'
import type { WallpaperId } from '@/shared/wallpapers'

export function usePalette(wallpaperId: WallpaperId, paletteId: string) {
  useEffect(() => {
    applyPalette(wallpaperId, paletteId)
  }, [wallpaperId, paletteId])
}
