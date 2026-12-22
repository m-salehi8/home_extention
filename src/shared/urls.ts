export function normalizeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const withProtocol = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`
  try {
    const parsed = new URL(withProtocol)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    if (!parsed.hostname.includes('.')) return null
    return parsed.toString()
  } catch {
    return null
  }
}

export function faviconForUrl(url: string): string {
  if (typeof chrome === 'undefined' || !chrome.runtime?.id) return ''
  return chrome.runtime.getURL('_favicon/?size=32&pageUrl=' + encodeURIComponent(url))
}

export function titleFromUrl(url: string): string {
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '')
    const parts = parsed.pathname.split('/').filter(Boolean)
    if ((host === 'github.com' || host === 'gitlab.com') && parts.length >= 2) {
      return `${parts[0]}/${parts[1]}`
    }
    const last = parts.at(-1)
    if (!last) return host
    return decodeURIComponent(last).replace(/[-_]+/g, ' ')
  } catch {
    return url
  }
}
