import { useEffect, useState } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { CaptureForm } from '@/components/CaptureForm'
import { Glass } from '@/components/Glass'
import { usePalette } from '@/hooks/usePalette'
import { useUiTheme } from '@/hooks/useUiTheme'
import { captureActivePage, type PageCapture } from '@/shared/capture'
import { loadState, createCardId, updateState } from '@/shared/storage'
import { normalizePaletteId } from '@/shared/palettes'
import { normalizeThemeId, type UiThemeId } from '@/shared/themes'
import { normalizeWallpaperId, type WallpaperId } from '@/shared/wallpapers'
import type { CardDraft, IntentCard } from '@/shared/types'

export function PopupApp() {
  const [capture, setCapture] = useState<PageCapture | null>(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [themeId, setThemeId] = useState<UiThemeId>('slidecraft')
  const [wallpaperId, setWallpaperId] = useState<WallpaperId>('misty-peaks')
  const [paletteId, setPaletteId] = useState('fog')

  useUiTheme(themeId)
  usePalette(wallpaperId, paletteId)

  useEffect(() => {
    loadState()
      .then((state) => {
        const nextWallpaper = normalizeWallpaperId(state.wallpaperId)
        setThemeId(normalizeThemeId(state.uiThemeId))
        setWallpaperId(nextWallpaper)
        setPaletteId(normalizePaletteId(nextWallpaper, state.paletteId))
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    captureActivePage()
      .then(setCapture)
      .catch(() => setError('خواندن تب فعلی انجام نشد.'))
  }, [])

  async function save(draft: CardDraft) {

    const card: IntentCard = {
      id: createCardId(),
      url: draft.url,
      title: draft.title,
      favicon: '',
      type: draft.type,
      intent: draft.intent,
      note: draft.note,
      excerpt: draft.excerpt || capture?.excerpt || '',
      description: capture?.description ?? '',
      source: 'manual',
      createdAt: Date.now(),
      lastOpenedAt: null,
      status: 'inbox',
    }
    await updateState(state => ({ ...state, cards: [card, ...state.cards] }))
    setSaved(true)
  }

  return (
    <div className="popup-frame text-white">
      <div className="popup-backdrop" aria-hidden />
      <Glass className="!rounded-[24px] !p-4">
        <div className="mb-4 flex items-start gap-3">
          <span className="popup-icon grid size-10 place-items-center rounded-2xl">
            <img src="./favicon.svg" width="40" alt="" />
          </span>
          <div>
            <p className="popup-kicker">شب‌تاب</p>
            <h1 className="popup-title popup-lead">برای بعد نگهش دار</h1>
            <p className="popup-helper">
              یه یادداشت کوتاه برای وقتی که برمی‌گردی بنویس.
            </p>
          </div>
        </div>

        {error ? (
          <p className="mb-3 rounded-xl border border-red-300/20 bg-red-400/10 px-3 py-2 text-xs text-red-100">
            {error}
          </p>
        ) : null}

        {!capture && !error ? (
          <div className="mb-4 flex items-center gap-2 rounded-2xl bg-white/6 px-3 py-3 text-sm text-white/70">
            <Loader2 className="size-4 animate-spin accent-text" />
            <span className="loading-dots">در حال خواندن تب فعلی</span>
          </div>
        ) : null}

        {saved ? (
          <div className="grid place-items-center gap-3 py-10 text-center">
            <CheckCircle2 className="size-12 accent-text" />
            <div>
              <p className="text-base font-semibold">ذخیره شد</p>
              <p className="mt-1 text-xs text-white/55">توی تب جدید، از بخش «لینک‌های من» پیداش می‌کنی.</p>
            </div>
          </div>
        ) : null}

        {capture?.blockedReason && !saved ? (
          <p className="mb-3 rounded-xl bg-white/6 px-3 py-2 text-xs text-white/70">{capture.blockedReason}</p>
        ) : null}

        {capture && !saved && (!capture.blockedReason || !capture.url) ? (
          <CaptureForm
            initial={{
              url: capture.url,
              title: capture.title,
              excerpt: capture.excerpt,
              type: capture.type,
            }}
            submitLabel="افزودن به شب‌تاب"
            onSubmit={save}
          />
        ) : null}
      </Glass>
    </div>
  )
}