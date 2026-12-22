import { registerHooks } from 'node:module'
import test from 'node:test'
import assert from 'node:assert/strict'
registerHooks({
  resolve(s, c, next) {
    return next(
      s.startsWith('@/') ? new URL('../src/' + s.slice(2) + '.ts', import.meta.url).href : s,
      c,
    )
  },
})
let db = {},
  writes = 0
globalThis.chrome = {
  storage: {
    local: {
      get: async () => structuredClone(db),
      set: async (obj) => {
        writes++
        Object.assign(db, structuredClone(obj))
      },
    },
  },
}
const { loadState, updateState, reconcile } = await import('../src/shared/storage.ts')
const { ingestBookmark, importBookmarks } = await import('../src/shared/bookmark.ts')
const item = (i) => ({ url: 'https://example.org/' + i, title: String(i) })
test('parallel saves and empty shortcuts', async () => {
  await Promise.all([
    ...Array.from({ length: 20 }, (_, i) => ingestBookmark(item(i))),
    updateState((s) => ({ ...s, shortcuts: [] })),
  ])
  const state = await loadState()
  assert.equal(state.cards.length, 20)
  assert.deepEqual(state.shortcuts, [])
})
test('single batch, repeat import has no writes', async () => {
  const list = Array.from({ length: 500 }, (_, i) => item(i + 1000))
  writes = 0
  assert.equal(await importBookmarks([...list, ...list]), 500)
  assert.equal(await importBookmarks(list), 0)
  assert.equal(writes, 1)
})
test('stale tab preserves new records and other edits', () => {
  const a = { id: 'a', note: '', status: 'inbox' },
    b = { id: 'b' }
  assert.deepEqual(reconcile([a], [{ ...a, note: 'hi' }], [b, { ...a, status: 'done' }]), [
    b,
    { ...a, note: 'hi', status: 'done' },
  ])
})
const { seal, unseal, derive } = await import('../src/shared/vault.ts')
test('vault roundtrip, wrong password and purpose', async () => {
  const access = await derive('example long password')
  const box = await seal(['local test'], access, 'accounts')
  assert.deepEqual(await unseal(box, access, 'accounts'), ['local test'])
  await assert.rejects(unseal(box, await derive('wrong', box.salt), 'accounts'))
  await assert.rejects(unseal(box, access, 'backup'))
})
test('RFC 6238 SHA1 published test vector', async () => {
  const { generateTotp } = await import('../src/shared/totp.ts')
  assert.equal(
    await generateTotp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', { digits: 8, timestamp: 59000 }),
    '94287082',
  )
})
test('wallpaper ids include the photo set and unknown values fall back', async () => {
  const { WALLPAPERS, normalizeWallpaperId, isPhotoWallpaper } = await import('../src/shared/wallpapers.ts')
  assert.deepEqual(
    [...WALLPAPERS],
    ['ridge', 'dusk', 'aurora', 'pier-rain', 'misty-peaks', 'line-mountains', 'snow-ridge', 'astronaut'],
  )
  assert.equal(normalizeWallpaperId('snow-ridge'), 'snow-ridge')
  assert.equal(normalizeWallpaperId('ridge'), 'ridge')
  assert.equal(normalizeWallpaperId('missing'), 'misty-peaks')
  assert.equal(isPhotoWallpaper('astronaut'), true)
  assert.equal(isPhotoWallpaper('ridge'), false)
})
test('each wallpaper offers readable color palettes', async () => {
  const { WALLPAPERS } = await import('../src/shared/wallpapers.ts')
  const {
    WALLPAPER_PALETTES,
    DEFAULT_PALETTE_IDS,
    normalizePaletteId,
    palettesFor,
    paletteAfterWallpaperChange,
  } = await import('../src/shared/palettes.ts')
  const channel = (hex, start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255
  const linear = (value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  const luminance = (hex) =>
    0.2126 * linear(channel(hex, 1)) + 0.7152 * linear(channel(hex, 3)) + 0.0722 * linear(channel(hex, 5))
  const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
    return (hi + 0.05) / (lo + 0.05)
  }
  for (const wallpaperId of WALLPAPERS) {
    const palettes = palettesFor(wallpaperId)
    assert.equal(palettes.length, 3)
    assert.equal(WALLPAPER_PALETTES[wallpaperId].length, 3)
    assert.equal(normalizePaletteId(wallpaperId, 'missing'), DEFAULT_PALETTE_IDS[wallpaperId])
    assert.equal(
      paletteAfterWallpaperChange(wallpaperId, { [wallpaperId]: palettes[1].id }),
      palettes[1].id,
    )
    for (const palette of palettes) {
      assert.equal(normalizePaletteId(wallpaperId, palette.id), palette.id)
      assert.ok(contrast(palette.textHex, palette.cardHex) >= 4.5, palette.id + ' text')
      assert.ok(contrast(palette.accent, palette.accentInk) >= 4.5, palette.id + ' accent')
    }
  }
})
test('layout validation prevents duplicate widgets', async () => {
  const { defaultDesk, validDesk } = await import('../src/shared/desk.ts')
  assert.ok(validDesk(defaultDesk))
  assert.equal(validDesk({ ...defaultDesk, left: ['shortcuts'] }), false)
})
test('storage failure reaches the caller, next save still succeeds', async () => {
  const local = chrome.storage.local,
    original = local.set
  local.set = async () => {
    throw new Error('Quota')
  }
  await assert.rejects(ingestBookmark(item(5000)), /Quota/)
  local.set = original
  assert.equal((await ingestBookmark(item(5001))).title, '5001')
})

const { saveNote, subscribeState } = await import('../src/shared/storage.ts')
test('first note on a clean installation survives reload and a card update', async () => {
  db = {}
  await saveNote('یادداشت من')
  assert.equal((await loadState()).dailyNote, 'یادداشت من')
  await ingestBookmark(item(1))
  assert.equal((await loadState()).dailyNote, 'یادداشت من')
})

test('legacy note, parallel card saves and restoring an empty note', async () => {
  db = { 'yadam-state': { cards: [], shortcuts: [], dailyNote: 'before' } }
  assert.equal((await loadState()).dailyNote, 'before')
  await Promise.all([saveNote('after'), ingestBookmark(item(3)), ingestBookmark(item(4))])
  const state = await loadState()
  assert.equal(state.dailyNote, 'after')
  assert.equal(state.cards.length, 2)
  const before = db['yadam-state']
  await saveNote('more')
  assert.equal(db['yadam-state'], before)
  await updateState(() => ({ ...state, dailyNote: '' }))
  assert.equal((await loadState()).dailyNote, '')
})

test('storage events preserve unrelated fields and clear missing optional fields on restore', () => {
  let listener
  chrome.storage.onChanged = {
    addListener: (fn) => {
      listener = fn
    },
    removeListener: () => {
      listener = null
    },
  }
  let current = { dailyNote: 'saved', vault: { data: 'test' }, desk: { name: 'demo' } }
  const stop = subscribeState((patch) => {
    current = { ...current, ...patch }
  })
  listener({ 'yadam-state': { newValue: { cards: [], shortcuts: [], dailyNote: '' } } }, 'local')
  assert.equal(current.dailyNote, 'saved')
  assert.equal(current.vault, undefined)
  assert.equal(current.desk, undefined)
  const cards = current.cards
  listener({ 'yadam-daily-note': { newValue: 'new' } }, 'local')
  assert.equal(current.cards, cards)
  assert.equal(current.dailyNote, 'new')
  stop()
  assert.equal(listener, null)
})

test('bookmark repetition does not write unchanged state', async () => {
  await ingestBookmark(item(100))
  writes = 0
  await ingestBookmark(item(100))
  assert.equal(writes, 0)
})

const { drawLink, pickDailyQuest } = await import('../src/shared/quest.ts')
test('fortune prefers forgotten links, excludes archived links and avoids repeats', () => {
  const now = 10 * 86400000
  const pool = [0, 1, 2, 3, 4].map((i) => ({
    id: String(i),
    status: i === 4 ? 'archived' : 'inbox',
    createdAt: i === 1 ? now : 0,
  }))
  const seen = new Set()
  let id = '0'
  const picks = []
  for (let i = 0; i < 4; i++) {
    id = drawLink(pool, id, seen, now, () => 0).id
    picks.push(id)
  }
  assert.deepEqual(picks, ['2', '3', '1', '0'])
  assert.equal(drawLink(pool.slice(0, 1), '0', new Set()), null)
  assert.equal(pickDailyQuest(pool, { day: 'yesterday', cardId: '0' }, 'today').cardId, '2')
})
test('stars persist when a different tab changes the note', () => {
  const before = { id: 'a', note: 'x' }
  assert.deepEqual(reconcile([before], [{ ...before, starred: true }], [{ ...before, note: 'y' }]), [
    { id: 'a', note: 'y', starred: true },
  ])
})

test('old layouts gain both meters once, hidden meters stay hidden', async () => {
  const { upgradeDesk, validDesk } = await import('../src/shared/desk.ts')
  const old = { left: ['codes'], right: ['note'], name: 'me' }
  const upgraded = upgradeDesk(old)
  assert.ok(validDesk(upgraded))
  assert.equal(upgraded.version, 4)
  assert.deepEqual(upgraded.left, ['speed', 'codes', 'clipboard'])
  assert.deepEqual(upgraded.right, ['memory', 'tasks', 'note'])
  assert.deepEqual(upgradeDesk({ ...upgraded, left: [] }).left, [])
})
test('clipboard capture dedupes, pins survive clear, and blank text is ignored', async () => {
  const {
    captureClipboardItem,
    clearClipboardItems,
    removeClipboardItem,
    toggleClipboardPin,
  } = await import('../src/shared/clipboard.ts')
  let items = captureClipboardItem([], '  سلام  ', 10)
  items = captureClipboardItem(items, 'دوم', 20)
  items = captureClipboardItem(items, 'سلام', 30)
  assert.equal(items.length, 2)
  assert.equal(items[0].text, 'سلام')
  items = toggleClipboardPin(items, items[0].id)
  items = clearClipboardItems(items)
  assert.equal(items.length, 1)
  assert.equal(items[0].pinned, true)
  items = removeClipboardItem(items, items[0].id)
  assert.deepEqual(items, [])
  assert.deepEqual(captureClipboardItem([], '   '), [])
})
test('clipboard URL detection accepts a lone address and rejects mixed text', async () => {
  const { clipboardItemUrl } = await import('../src/shared/clipboard.ts')
  assert.equal(clipboardItemUrl('https://react.dev/learn'), 'https://react.dev/learn')
  assert.equal(clipboardItemUrl('  github.com/vitejs/vite  '), 'https://github.com/vitejs/vite')
  assert.equal(clipboardItemUrl('ببین https://react.dev/learn'), null)
  assert.equal(clipboardItemUrl('سلام'), null)
})
test('today tasks stay separate, dated tasks keep their day, done items sort last', async () => {
  const { addTask, doneTasks, openTasks, toggleTask, tasksForDay } = await import('../src/shared/tasks.ts')
  let tasks = addTask([], 'خرید نان', null, 10)
  tasks = addTask(tasks, 'تماس', '1404-10-02', 20)
  assert.equal(openTasks(tasks).length, 2)
  assert.equal(tasksForDay(tasks, '1404-10-02')[0].title, 'تماس')
  tasks = toggleTask(tasks, tasks.find((task) => task.title === 'خرید نان').id)
  assert.equal(openTasks(tasks).length, 1)
  assert.equal(doneTasks(tasks)[0].title, 'خرید نان')
  assert.equal(addTask(tasks, '   ').length, tasks.length)
})
test('download test rejects partial data and never transmits cookies', async (t) => {
  const { measureDownload } = await import('../src/shared/meters.ts')
  const fake = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(init.credentials, 'omit')
    assert.equal(init.referrerPolicy, 'no-referrer')
    return new Response(new Uint8Array(2))
  })
  await assert.rejects(measureDownload(new AbortController().signal), /Incomplete/)
  assert.equal(fake.mock.callCount(), 1)
})
test('memory ranking excludes private pages, skips suspended tabs and tolerates closed tabs', async () => {
  const { measureTabs } = await import('../src/shared/meters.ts')
  const saved = globalThis.window
  globalThis.window = globalThis
  const scanned = []
  chrome.tabs = {
    query: async () => [
      { id: 1, url: 'https://one.test' },
      { id: 2, url: 'https://two.test' },
      { id: 3, url: 'https://three.test', incognito: true },
      { id: 4, url: 'chrome://settings' },
      { id: 5, url: 'https://other.test', discarded: true },
      { id: 6, url: 'http://gone.test' },
    ],
  }
  chrome.scripting = {
    executeScript: async ({ target }) => {
      scanned.push(target.tabId)
      if (target.tabId === 6) throw Error('closed')
      return [{ result: target.tabId * 100 }]
    },
  }
  try {
    const rows = await measureTabs(new AbortController().signal)
    assert.deepEqual(scanned, [1, 2, 6])
    assert.equal(rows.length, 5)
    assert.equal(rows[0].id, 2)
    assert.equal(rows[1].bytes, 100)
    assert.ok(rows.slice(2).every((row) => row.reason))
  } finally {
    globalThis.window = saved
  }
})
