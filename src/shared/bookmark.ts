import { detectCardType } from '@/shared/detect'
import { createCardId, updateState } from '@/shared/storage'
import type { IntentCard } from '@/shared/types'
import { faviconForUrl, normalizeHttpUrl, titleFromUrl } from '@/shared/urls'

export type BookmarkDetails = {
  url: string
  title: string
  favicon?: string
  description?: string
  excerpt?: string
}

function makeCard(details: BookmarkDetails, url: string): IntentCard {
  return {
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
}

export async function ingestBookmark(details: BookmarkDetails) {
  const url = normalizeHttpUrl(details.url)
  if (!url) return null
  const state = await updateState((current) => {
    const existing = current.cards.find((card) => card.status === 'inbox' && card.url === url)
    if (!existing) return { ...current, cards: [makeCard(details, url), ...current.cards] }
    if ((existing.description || !details.description) && (existing.excerpt || !details.excerpt))
      return current
    return {
      ...current,
      cards: current.cards.map((card) =>
        card !== existing
          ? card
          : {
              ...card,
              description: card.description || details.description || '',
              excerpt: card.excerpt || details.excerpt || '',
            },
      ),
    }
  })
  return state.cards.find((card) => card.url === url && card.status === 'inbox') ?? null
}

export async function importBookmarks(items: { url?: string; title: string }[]) {
  let count = 0
  await updateState((current) => {
    const known = new Set(current.cards.map((card) => card.url))
    const added: IntentCard[] = []
    for (const item of items) {
      const url = normalizeHttpUrl(item.url ?? '')
      if (!url || known.has(url)) continue
      known.add(url)
      added.push(makeCard({ url, title: item.title }, url))
    }
    count = added.length
    return count ? { ...current, cards: [...added, ...current.cards] } : current
  })
  return count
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
