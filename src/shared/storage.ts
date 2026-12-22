import { normalizeClipboardItems } from '@/shared/clipboard'
import { emptyState, PREVIEW_STORAGE_KEY, STORAGE_KEY } from '@/shared/defaults'
import { normalizeTasks } from '@/shared/tasks'
import { normalizePaletteId, normalizeWallpaperPalettes } from '@/shared/palettes'
import { normalizeThemeId } from '@/shared/themes'
import { normalizeWallpaperId } from '@/shared/wallpapers'
import { sampleState } from '@/shared/sample'
import type { AppState, IntentCard, Shortcut } from '@/shared/types'

// The note changes on every keystroke. Keep the legacy field readable until
// the first full save, then use a small independent record for fast updates.
const NOTE_KEY = 'yadam-daily-note'

export async function saveNote(dailyNote: string) {
  if (!isExtensionRuntime()) {
    await updateState((current) => ({ ...current, dailyNote }))
    return
  }
  await navigator.locks.request(STORAGE_KEY, () => chrome.storage.local.set({ [NOTE_KEY]: dailyNote }))
}

export function isExtensionRuntime(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome.storage?.local)
}

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== 'object') return false
  const state = value as AppState
  return Array.isArray(state.cards) && Array.isArray(state.shortcuts)
}

function mergeState(value: unknown): AppState {
  const fallback = emptyState()
  if (!isAppState(value)) throw new Error('Invalid saved data')
  return {
    ...fallback,
    ...value,
    cards: value.cards.map(normalizeCard),
    shortcuts: value.shortcuts,
    clipboardItems: normalizeClipboardItems(value.clipboardItems),
    tasks: normalizeTasks(value.tasks),
    totpAccounts: Array.isArray(value.totpAccounts) ? value.totpAccounts : [],
    codesHidden: Boolean(value.codesHidden),
    streakCount: Number(value.streakCount) || 0,
    streakDay: value.streakDay ?? '',
    dailyQuest: value.dailyQuest ?? null,
    uiThemeId: normalizeThemeId(value.uiThemeId),
    wallpaperId: normalizeWallpaperId(value.wallpaperId),
    wallpaperPalettes: normalizeWallpaperPalettes(value.wallpaperPalettes),
    paletteId: normalizePaletteId(
      normalizeWallpaperId(value.wallpaperId),
      value.paletteId ??
        normalizeWallpaperPalettes(value.wallpaperPalettes)[normalizeWallpaperId(value.wallpaperId)],
    ),
  }
}

export async function loadState(): Promise<AppState> {
  if (isExtensionRuntime()) {
    const result = await chrome.storage.local.get([STORAGE_KEY, NOTE_KEY])
    const stored = result[STORAGE_KEY]
    const state = stored === undefined ? emptyState() : mergeState(stored)
    if (typeof result[NOTE_KEY] === 'string') state.dailyNote = result[NOTE_KEY]
    return state
  }

  const raw = localStorage.getItem(PREVIEW_STORAGE_KEY)
  if (!raw) {
    const initial = sampleState()
    localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(initial))
    return initial
  }
  try {
    return mergeState(JSON.parse(raw) as unknown)
  } catch {
    const initial = sampleState()
    localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(initial))
    return initial
  }
}

async function saveState(state: AppState): Promise<void> {
  if (isExtensionRuntime()) {
    await chrome.storage.local.set({
      [STORAGE_KEY]: { ...state, dailyNote: '' },
      [NOTE_KEY]: state.dailyNote,
    })
    return
  }
  localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(state))
  window.dispatchEvent(new CustomEvent('yadam-save', { detail: state }))
}

export function subscribeState(onChange: (patch: Partial<AppState>) => void): () => void {
  if (isExtensionRuntime()) {
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }, area: string) => {
      if (area !== 'local') return
      const record = changes[STORAGE_KEY]
      const note = changes[NOTE_KEY]
      if (!record && !note) return
      const patch: Partial<AppState> = record
        ? record.newValue === undefined
          ? emptyState()
          : mergeState(record.newValue)
        : {}
      // Chrome omits unchanged keys when writing the pair.
      if (note) patch.dailyNote = typeof note.newValue === 'string' ? note.newValue : ''
      else if (record?.newValue !== undefined) delete patch.dailyNote
      onChange(patch)
    }
    chrome.storage.onChanged.addListener(listener)
    return () => chrome.storage.onChanged.removeListener(listener)
  }

  const listener = (event: StorageEvent) => {
    if (event.key !== PREVIEW_STORAGE_KEY || !event.newValue) return
    try {
      onChange(mergeState(JSON.parse(event.newValue) as unknown))
    } catch {
      // Ignore malformed preview writes from another tab.
    }
  }
  window.addEventListener('storage', listener)
  const local = (event: Event) => onChange((event as CustomEvent<AppState>).detail)
  window.addEventListener('yadam-save', local)
  return () => {
    window.removeEventListener('storage', listener)
    window.removeEventListener('yadam-save', local)
  }
}

export async function updateState(updater: (state: AppState) => AppState): Promise<AppState> {
  // All extension pages and the service worker share this origin lock.
  return navigator.locks.request(STORAGE_KEY, async () => {
    const current = await loadState()
    const next = updater(current)
    if (next !== current) await saveState(next)
    return next
  })
}

export function createCardId(): string {
  return `card-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function createShortcutId(): string {
  return `shortcut-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function upsertCard(cards: IntentCard[], card: IntentCard): IntentCard[] {
  const index = cards.findIndex((item) => item.id === card.id)
  if (index === -1) return [card, ...cards]
  const next = cards.slice()
  next[index] = card
  return next
}

export function upsertShortcut(shortcuts: Shortcut[], shortcut: Shortcut): Shortcut[] {
  return [...shortcuts, shortcut]
}

function normalizeCard(card: IntentCard): IntentCard {
  return {
    ...card,
    intent: card.intent ?? null,
    description: card.description ?? '',
    source: card.source ?? 'manual',
    excerpt: card.excerpt ?? '',
    note: card.note ?? '',
  }
}

export function pendingIntentCount(cards: IntentCard[]): number {
  return cards.filter((card) => card.status === 'inbox' && card.intent === null).length
}

// Replay just the edits from the rendered snapshot over the latest records.
export function reconcile<T extends { id: string }>(before: T[], edited: T[], latest: T[]): T[] {
  const base = new Map(before.map((item) => [item.id, item]))
  const changes = new Map(edited.map((item) => [item.id, item]))
  const additions = edited.filter((item) => !base.has(item.id))
  return [
    ...additions,
    ...latest.flatMap((item) => {
      const previous = base.get(item.id)
      const next = changes.get(item.id)
      if (!previous) return next ? [] : [item]
      if (!next) return []
      if (next === previous) return [item]
      const result = { ...item }
      for (const key in next) {
        if (previous[key] !== next[key]) result[key] = next[key]
      }
      return [result]
    }),
  ]
}
