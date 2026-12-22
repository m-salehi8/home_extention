import { flattenBookmarks, ingestBookmark, importBookmarks } from '@/shared/bookmark'
import { loadState, pendingIntentCount } from '@/shared/storage'
import { normalizeHttpUrl } from '@/shared/urls'

import { STORAGE_KEY } from '@/shared/defaults'
import type { IntentCard } from '@/shared/types'

async function refreshBadge(cards: IntentCard[]) {
  const count = pendingIntentCount(cards)
  await chrome.action.setBadgeText({ text: count > 0 ? String(count) : '' })
  await chrome.action.setBadgeBackgroundColor({ color: '#c9844a' })
}

chrome.bookmarks.onCreated.addListener(async (_id, bookmark) => {
  if (!bookmark.url) return
  const url = normalizeHttpUrl(bookmark.url)
  if (!url) return
  await ingestBookmark({ url, title: bookmark.title })
})

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== 'import-bookmarks') return
  void (async () => {
    const tree = await chrome.bookmarks.getTree()
    const bookmarks = flattenBookmarks(tree)
    const imported = await importBookmarks(bookmarks)
    sendResponse({ imported })
  })().catch(() => sendResponse({ error: true }))
  return true
})

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes[STORAGE_KEY]) {
    const value = changes[STORAGE_KEY].newValue as { cards?: IntentCard[] } | undefined
    void refreshBadge(value?.cards ?? [])
  }
})

chrome.runtime.onInstalled.addListener(() => {
  void loadState().then((state) => refreshBadge(state.cards))
})

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'save-intent') return
  try {
    await chrome.action.openPopup()
  } catch {
    await chrome.windows.create({
      url: chrome.runtime.getURL('popup.html'),
      type: 'popup',
      width: 420,
      height: 640,
    })
  }
})
