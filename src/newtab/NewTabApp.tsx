import { useEffect, useState } from 'react'
import { DeskSettingsDialog } from '@/newtab/DeskSettingsDialog'
import { ThemeDeskLayout } from '@/newtab/ThemeDeskLayout'
import { StatusScreen } from '@/newtab/widgets'
import { ThemeDecor } from '@/components/ThemeDecor'
import { useAppState } from '@/hooks/useAppState'
import { useUiTheme } from '@/hooks/useUiTheme'
import { wallpaperUrl } from '@/shared/assets'
import { bumpStreak, localDayKey, pickDailyQuest } from '@/shared/quest'
import { isExtensionRuntime } from '@/shared/storage'
import type { UiThemeId } from '@/shared/themes'
import type { IntentCard, WallpaperId } from '@/shared/types'

export function NewTabApp() {
  const { state, error, loading, update } = useAppState()
  const [now, setNow] = useState(() => new Date())
  const [settingsOpen, setSettingsOpen] = useState(false)
  const isPreview = !isExtensionRuntime()

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const quest = state ? pickDailyQuest(state.cards, state.dailyQuest) : null

  useEffect(() => {
    if (!state || !quest) return
    if (state.dailyQuest?.day === quest.day && state.dailyQuest.cardId === quest.cardId) return
    void update((current) => ({ ...current, dailyQuest: quest }))
  }, [quest, state, update])

  useUiTheme(state?.uiThemeId ?? 'slidecraft')

  const questCard = state?.cards.find((card) => card.id === quest?.cardId) ?? null

  if (loading) {
    return <StatusScreen title="در حال آماده‌سازی" body="کارت‌ها و تنظیمات یادم را می‌خوانم..." />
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
      <div className="desk-wallpaper" aria-hidden />
      <div
        className="desk-wallpaper-photo"
        style={{ backgroundImage: `url("${photo}")` }}
        aria-hidden
      />
      <ThemeDecor />
      <div className="desk-grain" aria-hidden />
      <div className="desk-scrim" aria-hidden />
      <div className="desk-glow desk-glow-a" aria-hidden />
      <div className="desk-glow desk-glow-b" aria-hidden />

      <DeskSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        themeId={state.uiThemeId}
        wallpaperId={state.wallpaperId}
        searchEngine={state.searchEngine}
        onTheme={(uiThemeId) => {
          void update((current) => ({ ...current, uiThemeId }))
        }}
        onWallpaper={(wallpaperId) => {
          void update((current) => ({ ...current, wallpaperId }))
        }}
        onSearchEngine={(searchEngine) => {
          void update((current) => ({ ...current, searchEngine }))
        }}
      />

      <ThemeDeskLayout
        now={now}
        state={state}
        isPreview={isPreview}
        error={error}
        questCard={questCard}
        onOpenSettings={() => setSettingsOpen(true)}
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
          void update((current) => ({ ...current, shortcuts }))
        }}
        onCards={(cards) => {
          void update((current) => {
            const newlyDone = cards.some((card) => {
              const previous = current.cards.find((item) => item.id === card.id)
              return card.status === 'done' && previous?.status !== 'done'
            })
            return {
              ...current,
              cards,
              ...(newlyDone ? bumpStreak(current.streakCount, current.streakDay) : {}),
            }
          })
        }}
        onTotp={(totpAccounts) => {
          void update((current) => ({ ...current, totpAccounts }))
        }}
        onCodesHidden={(codesHidden) => {
          void update((current) => ({ ...current, codesHidden }))
        }}
        onDailyNote={(dailyNote) => {
          void update((current) => ({ ...current, dailyNote }))
        }}
        onQuestOpen={() => questCard && openCard(questCard)}
        onQuestDone={() => questCard && markDone(questCard.id)}
        onQuestSkip={() => {
          const next = state.cards.find(
            (card) => card.status === 'inbox' && card.id !== questCard?.id,
          )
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