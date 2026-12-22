import type { ClipboardItem } from '@/shared/types'
import { normalizeHttpUrl } from '@/shared/urls'

export const CLIPBOARD_LIMIT = 40
export const CLIPBOARD_TEXT_LIMIT = 8000

export function createClipboardId(): string {
  return `clip-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function normalizeClipboardText(text: string): string {
  return text.split('\0').join('').replace(/\r\n/g, '\n').trim().slice(0, CLIPBOARD_TEXT_LIMIT)
}

export function clipboardItemUrl(text: string): string | null {
  const trimmed = normalizeClipboardText(text)
  if (!trimmed || /\s/.test(trimmed)) return null
  return normalizeHttpUrl(trimmed)
}

export function sortClipboardItems(items: ClipboardItem[]): ClipboardItem[] {
  return items.slice().sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return b.createdAt - a.createdAt
  })
}

export function normalizeClipboardItems(value: unknown): ClipboardItem[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const items: ClipboardItem[] = []
  for (const raw of value) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as Partial<ClipboardItem>
    if (typeof item.id !== 'string' || typeof item.text !== 'string' || seen.has(item.id)) continue
    const text = normalizeClipboardText(item.text)
    if (!text) continue
    seen.add(item.id)
    items.push({
      id: item.id,
      text,
      pinned: Boolean(item.pinned),
      createdAt: Number(item.createdAt) || Date.now(),
    })
  }
  return trimClipboardItems(sortClipboardItems(items))
}

export function captureClipboardItem(
  items: ClipboardItem[],
  text: string,
  now = Date.now(),
): ClipboardItem[] {
  const normalized = normalizeClipboardText(text)
  if (!normalized) return items
  const existing = items.find((item) => item.text === normalized)
  if (existing) {
    return sortClipboardItems(
      items.map((item) => (item.id === existing.id ? { ...item, createdAt: now } : item)),
    )
  }
  return trimClipboardItems(
    sortClipboardItems([
      { id: createClipboardId(), text: normalized, pinned: false, createdAt: now },
      ...items,
    ]),
  )
}

export function toggleClipboardPin(items: ClipboardItem[], id: string): ClipboardItem[] {
  return sortClipboardItems(
    items.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item)),
  )
}

export function removeClipboardItem(items: ClipboardItem[], id: string): ClipboardItem[] {
  return items.filter((item) => item.id !== id)
}

export function clearClipboardItems(items: ClipboardItem[]): ClipboardItem[] {
  return items.filter((item) => item.pinned)
}

function trimClipboardItems(items: ClipboardItem[]): ClipboardItem[] {
  const pinned = items.filter((item) => item.pinned)
  const rest = items.filter((item) => !item.pinned)
  const room = Math.max(0, CLIPBOARD_LIMIT - pinned.length)
  return sortClipboardItems([...pinned, ...rest.slice(0, room)])
}
