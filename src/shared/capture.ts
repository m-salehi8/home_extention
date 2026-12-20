import { detectCardType } from '@/shared/detect'
import { isExtensionRuntime } from '@/shared/storage'
import type { CardType } from '@/shared/types'
import { faviconForUrl, normalizeHttpUrl, titleFromUrl } from '@/shared/urls'

export type PageCapture = {
  url: string
  title: string
  excerpt: string
  description: string
  type: CardType
  favicon: string
  blockedReason: string | null
}

export async function readPageDetails(tabId: number): Promise<{
  title: string
  description: string
  excerpt: string
}> {
  try {
    const [result] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => {
        const meta = (selector: string) =>
          document.querySelector(selector)?.getAttribute('content')?.trim() ?? ''
        return {
          title: document.title.trim(),
          description:
            meta('meta[name="description"]') || meta('meta[property="og:description"]'),
          excerpt: window.getSelection()?.toString().trim() ?? '',
        }
      },
    })
    const value = result?.result
    return {
      title: value?.title ?? '',
      description: value?.description?.slice(0, 280) ?? '',
      excerpt: value?.excerpt?.slice(0, 280) ?? '',
    }
  } catch {
    return { title: '', description: '', excerpt: '' }
  }
}

export async function captureActivePage(): Promise<PageCapture> {
  if (!isExtensionRuntime()) {
    return {
      url: '',
      title: '',
      excerpt: '',
      description: '',
      type: 'other',
      favicon: '',
      blockedReason: 'در پیش‌نمایش، لینک را دستی وارد کنید.',
    }
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  const url = normalizeHttpUrl(tab?.url ?? '')
  if (!tab?.id || !url) {
    return {
      url: '',
      title: '',
      excerpt: '',
      description: '',
      type: 'other',
      favicon: '',
      blockedReason: 'این صفحه قابل ذخیره نیست. یک لینک معمولی باز کنید.',
    }
  }

  const details = await readPageDetails(tab.id)

  return {
    url,
    title: details.title || tab.title?.trim() || titleFromUrl(url),
    excerpt: details.excerpt,
    description: details.description,
    type: detectCardType(url),
    favicon: tab.favIconUrl || faviconForUrl(url),
    blockedReason: null,
  }
}
