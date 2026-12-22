import { useEffect } from 'react'
import { applyWallpaper, type WallpaperId } from '@/shared/wallpapers'

export function useWallpaper(wallpaperId: WallpaperId) {
  useEffect(() => {
    applyWallpaper(wallpaperId)
  }, [wallpaperId])
}
