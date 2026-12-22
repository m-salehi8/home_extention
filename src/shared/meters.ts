export type Speed = { mbps: number; latency: number }
export async function measureDownload(signal: AbortSignal): Promise<Speed> {
  async function download(size: number) {
    const response = await fetch('https://speed.cloudflare.com/__down?bytes=' + size, {
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal,
    })
    if (!response.ok || (await response.arrayBuffer()).byteLength !== size)
      throw new Error('Incomplete transfer')
  }
  const probe = performance.now()
  await download(1000)
  const start = performance.now()
  let bytes = 1_000_000
  await download(bytes)
  if (performance.now() - start < 800) {
    await download(4_000_000)
    bytes += 4_000_000
  }
  return {
    mbps: (bytes * 8) / (Math.max(1, performance.now() - start) * 1000),
    latency: Math.round(start - probe),
  }
}

export const pageAccess = { origins: ['https://*/*', 'http://*/*'] }
export type MemoryRow = { id: number; label: string; bytes?: number; reason?: string }

export async function measureTabs(signal: AbortSignal): Promise<MemoryRow[]> {
  const tabs = (await chrome.tabs.query({ windowType: 'normal' })).filter(
    (t) => t.id !== undefined && !t.incognito,
  )
  const rows: MemoryRow[] = []
  let cursor = 0
  async function run() {
    while (cursor < tabs.length && !signal.aborted) {
      const tab = tabs[cursor++]
      const id = tab.id!
      const row: MemoryRow = {
        id,
        label: tab.title || tab.url?.split('/')[2] || 'تب ' + (tab.index + 1),
      }
      rows.push(row)
      if (tab.discarded || tab.frozen) {
        row.reason = 'خواب'
        continue
      }
      if (!tab.url || !/^https?:/.test(tab.url)) {
        row.reason = 'محدود'
        continue
      }
      let timeout: number | undefined
      try {
        const [result] = await Promise.race([
          chrome.scripting.executeScript({
            target: { tabId: id },
            world: 'ISOLATED',
            func: () =>
              (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory
                ?.usedJSHeapSize ?? null,
          }),
          new Promise<never>((_, reject) => {
            timeout = window.setTimeout(() => reject(new Error('Timeout')), 2500)
          }),
        ])
        const bytes = result?.result
        if (typeof bytes === 'number' && Number.isFinite(bytes) && bytes >= 0) row.bytes = bytes
        else row.reason = 'نامشخص'
      } catch {
        row.reason = 'در دسترس نیست'
      } finally {
        clearTimeout(timeout)
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, run))
  return rows.sort((a, b) => (b.bytes ?? -1) - (a.bytes ?? -1))
}
