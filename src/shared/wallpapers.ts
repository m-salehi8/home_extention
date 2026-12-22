export const WALLPAPERS = [
  'ridge',
  'dusk',
  'aurora',
  'pier-rain',
  'misty-peaks',
  'line-mountains',
  'snow-ridge',
  'astronaut',
] as const

export type WallpaperId = (typeof WALLPAPERS)[number]

export const WALLPAPER_FILES: Record<WallpaperId, string> = {
  ridge: 'ridge.svg',
  dusk: 'dusk.svg',
  aurora: 'aurora.svg',
  'pier-rain': 'pier-rain.png',
  'misty-peaks': 'misty-peaks.jpg',
  'line-mountains': 'line-mountains.png',
  'snow-ridge': 'snow-ridge.jpg',
  astronaut: 'astronaut.png',
}

export const WALLPAPER_LABELS: Record<WallpaperId, string> = {
  ridge: 'خط‌الرأس شب',
  dusk: 'غروب کویر',
  aurora: 'شفق قطبی',
  'pier-rain': 'اسکله بارانی',
  'misty-peaks': 'قله‌های مه‌آلود',
  'line-mountains': 'خط کوهستان',
  'snow-ridge': 'خط‌الرأس برفی',
  astronaut: 'فضانورد',
}

const PHOTO_WALLPAPERS = new Set<WallpaperId>([
  'pier-rain',
  'misty-peaks',
  'line-mountains',
  'snow-ridge',
  'astronaut',
])

export function isWallpaperId(value: unknown): value is WallpaperId {
  return typeof value === 'string' && (WALLPAPERS as readonly string[]).includes(value)
}

export function normalizeWallpaperId(value: unknown): WallpaperId {
  return isWallpaperId(value) ? value : 'misty-peaks'
}

export function isPhotoWallpaper(id: WallpaperId): boolean {
  return PHOTO_WALLPAPERS.has(id)
}

/** Sets data attributes so photo wallpapers can use a stronger reading scrim. */
export function applyWallpaper(id: WallpaperId) {
  const root = document.documentElement
  root.dataset.wallpaper = id
  root.dataset.wallpaperKind = isPhotoWallpaper(id) ? 'photo' : 'art'
}
