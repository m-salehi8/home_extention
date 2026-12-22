import { upgradeDesk } from '@/shared/desk'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DeskSettingsDialog } from '@/newtab/DeskSettingsDialog'
import { ThemeDeskLayout } from '@/newtab/ThemeDeskLayout'
import { WallpaperPickerDialog } from '@/newtab/WallpaperPickerDialog'
import { StatusScreen } from '@/newtab/widgets'
import { ThemeDecor } from '@/components/ThemeDecor'
import { useAppState } from '@/hooks/useAppState'
import { usePalette } from '@/hooks/usePalette'
import { useUiTheme } from '@/hooks/useUiTheme'
import { useWallpaper } from '@/hooks/useWallpaper'
import { wallpaperUrl } from '@/shared/assets'
import {
  normalizePaletteId,
  paletteAfterWallpaperChange,
} from '@/shared/palettes'
import { bumpStreak, drawLink, localDayKey, pickDailyQuest } from '@/shared/quest'
import { isExtensionRuntime, reconcile } from '@/shared/storage'
import type { UiThemeId } from '@/shared/themes'
import type { IntentCard, WallpaperId } from '@/shared/types'

export function NewTabApp() {
  const { state, error, loading, update } = useAppState()
  const [now, setNow] = useState(() => new Date())
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [wallpaperOpen, setWallpaperOpen] = useState(false)
  const isPreview = !isExtensionRuntime()

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const drawn = useRef(new Set<string>())
  const cards = state?.cards
  const savedQuest = state?.dailyQuest
  const day = localDayKey(now)
  const quest = useMemo(
    () => (cards ? pickDailyQuest(cards, savedQuest ?? null, day) : null),
    [cards, savedQuest, day],
  )

  useEffect(() => {
    if (!quest || savedQuest === quest) return
    void update((current) => {
      const next = pickDailyQuest(current.cards, current.dailyQuest)
      return next === current.dailyQuest ? current : { ...current, dailyQuest: next }
    })
  }, [quest, savedQuest, update])

  const saveCards = useCallback(
    (edited: IntentCard[]) =>
      update((current) => {
        if (!cards) return current
        const merged = reconcile(cards, edited, current.cards)
        const old = new Map(current.cards.map((item) => [item.id, item.status]))
        const newlyDone = merged.some((card) => card.status === 'done' && old.get(card.id) !== 'done')
        return {
          ...current,
          cards: merged,
          ...(newlyDone ? bumpStreak(current.streakCount, current.streakDay) : {}),
        }
      }),
    [cards, update],
  )

  useUiTheme(state?.uiThemeId ?? 'slidecraft')
  useWallpaper(state?.wallpaperId ?? 'misty-peaks')
  usePalette(state?.wallpaperId ?? 'misty-peaks', state?.paletteId ?? 'fog')

  const questCard = state?.cards.find((card) => card.id === quest?.cardId) ?? null

  if (loading) {
    return <StatusScreen title="در حال آماده‌سازی" body="دارم لینک‌هات رو میارم…" />
  }
  if (error && !state) {
    return <StatusScreen title="خطا در بارگذاری" body={error} />
  }
  if (!state) {
    return <StatusScreen title="صفحه باز نشد" body="یک بار دیگر تب جدید را باز کن." />
  }

  function openCard(card: IntentCard) {
    void update((current) => ({
      ...current,
      cards: current.cards.map((item) =>
        item.id === card.id ? { ...item, lastOpenedAt: Date.now() } : item,
      ),
    }))
    window.open(card.url, '_blank', 'noopener,noreferrer')
  }

  function markDone(cardId: string) {
    void update((current) => ({
      ...current,
      ...bumpStreak(current.streakCount, current.streakDay),
      cards: current.cards.map((card) => (card.id === cardId ? { ...card, status: 'done' } : card)),
    }))
  }

  const photo = wallpaperUrl(state.wallpaperId)

  return (
    <div className="desk text-white">
      <a className="skip-link" href="#section-links">
        رفتن به لینک‌ها
      </a>
      <div className="desk-wallpaper" aria-hidden />
      <div className="desk-wallpaper-photo" style={{ backgroundImage: `url("${photo}")` }} aria-hidden />
      <ThemeDecor />
      <div className="desk-grain" aria-hidden />
      <div className="desk-scrim" aria-hidden />
      <div className="desk-glow desk-glow-a" aria-hidden />
      <div className="desk-glow desk-glow-b" aria-hidden />

      <DeskSettingsDialog
        desk={upgradeDesk(state.desk)}
        onDesk={(desk) => void update((current) => ({ ...current, desk }))}
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        themeId={state.uiThemeId}
        wallpaperId={state.wallpaperId}
        paletteId={state.paletteId}
        searchEngine={state.searchEngine}
        onTheme={(uiThemeId) => {
          void update((current) => ({ ...current, uiThemeId }))
        }}
        onWallpaper={(wallpaperId) => {
          void update((current) => {
            const wallpaperPalettes = {
              ...current.wallpaperPalettes,
              [current.wallpaperId]: current.paletteId,
            }
            return {
              ...current,
              wallpaperId,
              wallpaperPalettes,
              paletteId: paletteAfterWallpaperChange(wallpaperId, wallpaperPalettes),
            }
          })
        }}
        onPalette={(paletteId) => {
          void update((current) => {
            const next = normalizePaletteId(current.wallpaperId, paletteId)
            return {
              ...current,
              paletteId: next,
              wallpaperPalettes: { ...current.wallpaperPalettes, [current.wallpaperId]: next },
            }
          })
        }}
        onSearchEngine={(searchEngine) => {
          void update((current) => ({ ...current, searchEngine }))
        }}
      />

      <WallpaperPickerDialog
        open={wallpaperOpen}
        onOpenChange={setWallpaperOpen}
        wallpaperId={state.wallpaperId}
        paletteId={state.paletteId}
        onWallpaper={(wallpaperId) => {
          void update((current) => {
            const wallpaperPalettes = {
              ...current.wallpaperPalettes,
              [current.wallpaperId]: current.paletteId,
            }
            return {
              ...current,
              wallpaperId,
              wallpaperPalettes,
              paletteId: paletteAfterWallpaperChange(wallpaperId, wallpaperPalettes),
            }
          })
        }}
        onPalette={(paletteId) => {
          void update((current) => {
            const next = normalizePaletteId(current.wallpaperId, paletteId)
            return {
              ...current,
              paletteId: next,
              wallpaperPalettes: { ...current.wallpaperPalettes, [current.wallpaperId]: next },
            }
          })
        }}
      />

      <ThemeDeskLayout
        now={now}
        state={state}
        isPreview={isPreview}
        error={error}
        questCard={questCard}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenWallpaper={() => setWallpaperOpen(true)}
        onSearchEngine={(searchEngine) => {
          void update((current) => ({ ...current, searchEngine }))
        }}
        onTheme={(uiThemeId: UiThemeId) => {
          void update((current) => ({ ...current, uiThemeId }))
        }}
        onWallpaper={(wallpaperId: WallpaperId) => {
          void update((current) => ({ ...current, wallpaperId }))
        }}
        onShortcuts={(shortcuts) => {
          void update((current) => ({
            ...current,
            shortcuts: reconcile(state.shortcuts, shortcuts, current.shortcuts),
          }))
        }}
        onClipboard={(clipboardItems) => {
          void update((current) => ({ ...current, clipboardItems }))
        }}
        onTasks={(tasks) => {
          void update((current) => ({ ...current, tasks }))
        }}
        onCards={saveCards}
        onQuestOpen={() => questCard && openCard(questCard)}
        onQuestDone={() => questCard && markDone(questCard.id)}
        onQuestSkip={() => {
          const next = drawLink(state.cards, questCard?.id, drawn.current)
          if (!next) return
          void update((current) => ({
            ...current,
            dailyQuest: { day: localDayKey(), cardId: next.id },
          }))
        }}
        onRememberOpen={openCard}
      />
    </div>
  )
}
