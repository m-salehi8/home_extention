import { detectCardType } from '@/shared/detect'
import { createCardId, loadState, saveState } from '@/shared/storage'
import type { IntentCard } from '@/shared/types'
import { faviconForUrl, normalizeHttpUrl, titleFromUrl } from '@/shared/urls'

export type BookmarkDetails = {
  url: string
  title: string
  favicon?: string
  description?: string
  excerpt?: string
}

function sameUrl(left: string, right: string): boolean {
  return normalizeHttpUrl(left) === normalizeHttpUrl(right)
}

export async function ingestBookmark(details: BookmarkDetails): Promise<IntentCard | null> {
  const url = normalizeHttpUrl(details.url)
  if (!url) return null

  const state = await loadState()
  const existing = state.cards.find(
    (card) => card.status === 'inbox' && sameUrl(card.url, url),
  )

  if (existing) {
    const next: IntentCard = {
      ...existing,
      title: details.title.trim() || existing.title,
      favicon: details.favicon || existing.favicon,
      description: details.description?.trim() || existing.description,
      excerpt: details.excerpt?.trim() || existing.excerpt,
      source: existing.source === 'manual' ? existing.source : 'bookmark',
    }
    await saveState({
      ...state,
      cards: state.cards.map((card) => (card.id === existing.id ? next : card)),
    })
    return next
  }

  const card: IntentCard = {
    id: createCardId(),
    url,
    title: details.title.trim() || titleFromUrl(url),
    favicon: details.favicon || faviconForUrl(url),
    type: detectCardType(url),
    intent: null,
    note: '',
    excerpt: details.excerpt?.trim() ?? '',
    description: details.description?.trim() ?? '',
    source: 'bookmark',
    createdAt: Date.now(),
    lastOpenedAt: null,
    status: 'inbox',
  }

  await saveState({ ...state, cards: [card, ...state.cards] })
  return card
}

export function flattenBookmarks(
  nodes: chrome.bookmarks.BookmarkTreeNode[],
): chrome.bookmarks.BookmarkTreeNode[] {
  const items: chrome.bookmarks.BookmarkTreeNode[] = []
  for (const node of nodes) {
    if (node.url) items.push(node)
    if (node.children) items.push(...flattenBookmarks(node.children))
  }
  return items
}
