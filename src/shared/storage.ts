import { emptyState, PREVIEW_STORAGE_KEY, STORAGE_KEY } from '@/shared/defaults'
import { normalizeThemeId } from '@/shared/themes'
import { sampleState } from '@/shared/sample'
import type { AppState, IntentCard, Shortcut } from '@/shared/types'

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
  if (!isAppState(value)) return fallback
  return {
    ...fallback,
    ...value,
    cards: value.cards.map(normalizeCard),
    shortcuts: value.shortcuts.length > 0 ? value.shortcuts : fallback.shortcuts,
    totpAccounts: Array.isArray(value.totpAccounts) ? value.totpAccounts : [],
    codesHidden: Boolean(value.codesHidden),
    streakCount: Number(value.streakCount) || 0,
    streakDay: value.streakDay ?? '',
    dailyQuest: value.dailyQuest ?? null,
    uiThemeId: normalizeThemeId(value.uiThemeId),
  }
}

export async function loadState(): Promise<AppState> {
  if (isExtensionRuntime()) {
    const result = await chrome.storage.local.get(STORAGE_KEY)
    const stored = result[STORAGE_KEY]
    if (!stored) {
      const initial = emptyState()
      await chrome.storage.local.set({ [STORAGE_KEY]: initial })
      return initial
    }
    return mergeState(stored)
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

export async function saveState(state: AppState): Promise<void> {
  if (isExtensionRuntime()) {
    await chrome.storage.local.set({ [STORAGE_KEY]: state })
    return
  }
  localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(state))
}

export function subscribeState(onChange: (state: AppState) => void): () => void {
  if (isExtensionRuntime()) {
    const listener = (
      changes: { [key: string]: chrome.storage.StorageChange },
      area: string,
    ) => {
      if (area !== 'local' || !changes[STORAGE_KEY]) return
      onChange(mergeState(changes[STORAGE_KEY].newValue))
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
  return () => window.removeEventListener('storage', listener)
}

export async function updateState(
  updater: (state: AppState) => AppState,
): Promise<AppState> {
  const current = await loadState()
  const next = updater(current)
  await saveState(next)
  return next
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
