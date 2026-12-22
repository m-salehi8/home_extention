import type { UiThemeId } from '@/shared/themes'
import type { WallpaperId } from '@/shared/wallpapers'

export type { UiThemeId, WallpaperId }

export const CARD_TYPES = ['product', 'tool', 'skill', 'repo', 'other'] as const
export type CardType = (typeof CARD_TYPES)[number]

export const INTENTS = ['buy', 'try', 'learn', 'compare', 'read', 'share'] as const
export type Intent = (typeof INTENTS)[number]

export const CARD_STATUSES = ['inbox', 'done', 'archived'] as const
export type CardStatus = (typeof CARD_STATUSES)[number]

export type CardSource = 'manual' | 'bookmark'

export type IntentCard = {
  starred?: boolean
  id: string
  url: string
  title: string
  favicon: string
  type: CardType
  intent: Intent | null
  note: string
  excerpt: string
  description: string
  source: CardSource
  createdAt: number
  lastOpenedAt: number | null
  status: CardStatus
}

export type Shortcut = {
  id: string
  title: string
  url: string
}

export type SearchEngine = 'google' | 'bing' | 'duckduckgo'

export type TotpAccount = {
  id: string
  issuer: string
  account: string
  secret: string
  digits: number
  period: number
}

export type DailyQuest = {
  day: string
  cardId: string
}

export type ClipboardItem = {
  id: string
  text: string
  pinned: boolean
  createdAt: number
}

export type DeskTask = {
  id: string
  title: string
  done: boolean
  createdAt: number
  dueDay: string | null
}

export type AppState = {
  desk?: import("./desk").Desk
  vault?: import("./vault").Sealed
  cards: IntentCard[]
  shortcuts: Shortcut[]
  clipboardItems: ClipboardItem[]
  tasks: DeskTask[]
  wallpaperId: WallpaperId
  paletteId: string
  wallpaperPalettes?: Partial<Record<WallpaperId, string>>
  uiThemeId: UiThemeId
  dailyNote: string
  searchEngine: SearchEngine
  totpAccounts: TotpAccount[]
  codesHidden: boolean
  streakCount: number
  streakDay: string
  dailyQuest: DailyQuest | null
}

export type CardDraft = {
  url: string
  title: string
  excerpt: string
  type: CardType
  intent: Intent | null
  note: string
}
