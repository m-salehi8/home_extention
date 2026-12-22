import type { AppState, Shortcut } from '@/shared/types'

export const STORAGE_KEY = 'yadam-state'
export const PREVIEW_STORAGE_KEY = 'yadam-preview-state-v4'
export const RESURFACE_AFTER_DAYS = 3

export const DEFAULT_SHORTCUTS: Shortcut[] = [
  { id: 'google', title: 'گوگل', url: 'https://www.google.com' },
  { id: 'gmail', title: 'جیمیل', url: 'https://mail.google.com' },
  { id: 'github', title: 'گیت‌هاب', url: 'https://github.com' },
  { id: 'youtube', title: 'یوتیوب', url: 'https://www.youtube.com' },
  { id: 'chatgpt', title: 'چت', url: 'https://chatgpt.com' },
  { id: 'calendar', title: 'تقویم', url: 'https://calendar.google.com' },
]

export function emptyState(): AppState {
  return {
    vault: undefined,
    desk: undefined,
    cards: [],
    shortcuts: DEFAULT_SHORTCUTS,
    clipboardItems: [],
    tasks: [],
    wallpaperId: 'misty-peaks',
    paletteId: 'fog',
    wallpaperPalettes: { 'misty-peaks': 'fog' },
    uiThemeId: 'slidecraft',
    dailyNote: '',
    searchEngine: 'google',
    totpAccounts: [],
    codesHidden: true,
    streakCount: 0,
    streakDay: '',
    dailyQuest: null,
  }
}
