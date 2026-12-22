import { isExtensionRuntime } from '@/shared/storage'
import { WALLPAPER_FILES, type WallpaperId } from '@/shared/wallpapers'

export function publicAsset(path: string): string {
  const clean = path.replace(/^\//, '')
  if (isExtensionRuntime()) return chrome.runtime.getURL(clean)
  return `/${clean}`
}

export function wallpaperUrl(id: WallpaperId): string {
  return publicAsset(`wallpapers/${WALLPAPER_FILES[id]}`)
}
