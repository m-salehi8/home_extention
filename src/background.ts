import { flattenBookmarks, ingestBookmark } from '@/shared/bookmark'
import { readPageDetails } from '@/shared/capture'
import { loadState, pendingIntentCount } from '@/shared/storage'
import { faviconForUrl, normalizeHttpUrl } from '@/shared/urls'

async function refreshBadge() {
  const state = await loadState()
  const count = pendingIntentCount(state.cards)
  await chrome.action.setBadgeText({ text: count > 0 ? String(count) : '' })
  await chrome.action.setBadgeBackgroundColor({ color: '#c9844a' })
}

async function detailsForBookmark(url: string, title: string) {
  const tabs = await chrome.tabs.query({})
  const tab = tabs.find((item) => normalizeHttpUrl(item.url ?? '') === url)
  const page = tab?.id ? await readPageDetails(tab.id) : null
  return {
    url,
    title: page?.title || tab?.title || title,
    favicon: tab?.favIconUrl || faviconForUrl(url),
    description: page?.description ?? '',
    excerpt: page?.excerpt ?? '',
  }
}

chrome.bookmarks.onCreated.addListener(async (_id, bookmark) => {
  if (!bookmark.url) return
  const url = normalizeHttpUrl(bookmark.url)
  if (!url) return
  const details = await detailsForBookmark(url, bookmark.title)
  await ingestBookmark(details)
  await refreshBadge()
})

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== 'import-bookmarks') return
  void (async () => {
    const tree = await chrome.bookmarks.getTree()
    const bookmarks = flattenBookmarks(tree)
    let imported = 0
    for (const bookmark of bookmarks) {
      if (!bookmark.url) continue
      const card = await ingestBookmark({
        url: bookmark.url,
        title: bookmark.title,
      })
      if (card) imported += 1
    }
    await refreshBadge()
    sendResponse({ imported })
  })()
  return true
})

chrome.storage.onChanged.addListener((_changes, area) => {
  if (area === 'local') void refreshBadge()
})

chrome.runtime.onInstalled.addListener(() => {
  void refreshBadge()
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
