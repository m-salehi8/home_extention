import { isExtensionRuntime } from '@/shared/storage'
import type { WallpaperId } from '@/shared/types'

export function publicAsset(path: string): string {
  const clean = path.replace(/^\//, '')
  if (isExtensionRuntime()) return chrome.runtime.getURL(clean)
  return `/${clean}`
}

export function wallpaperUrl(id: WallpaperId): string {
  return publicAsset(`wallpapers/${id}.svg`)
}
