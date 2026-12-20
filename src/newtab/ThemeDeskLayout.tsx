import { IntentBoard, RememberWidget } from '@/newtab/IntentBoard'
import { TotpPanel } from '@/newtab/TotpWidget'
import {
  CalendarWidget,
  DailyNoteWidget,
  DailyQuestWidget,
  DeckHero,
  DeskTopBar,
  ShortcutsWidget,
  TideMasthead,
} from '@/newtab/widgets'
import type { AppState, IntentCard } from '@/shared/types'
import { normalizeThemeId, type UiThemeId } from '@/shared/themes'

export type DeskChromeProps = {
  now: Date
  state: AppState
  isPreview: boolean
  error: string | null
  questCard: IntentCard | null
  onSearchEngine: (engine: AppState['searchEngine']) => void
  onTheme: (uiThemeId: UiThemeId) => void
  onWallpaper: (wallpaperId: AppState['wallpaperId']) => void
  onShortcuts: (shortcuts: AppState['shortcuts']) => void
  onCards: (cards: IntentCard[]) => void
  onTotp: (accounts: AppState['totpAccounts']) => void
  onCodesHidden: (hidden: boolean) => void
  onDailyNote: (note: string) => void
  onQuestOpen: () => void
  onQuestDone: () => void
  onQuestSkip: () => void
  onRememberOpen: (card: IntentCard) => void
  onOpenSettings: () => void
}

function IntentMain({
  state,
  error,
  onCards,
}: Pick<DeskChromeProps, 'state' | 'error' | 'onCards'>) {
  return (
    <section className="desk-main">
      {error ? <p className="desk-inline-alert">{error}</p> : null}
      <IntentBoard
        cards={state.cards}
        onChange={(cards) => {
          onCards(cards)
        }}
      />
    </section>
  )
}

function RailStart({
  state,
  now,
  onShortcuts,
  onRememberOpen,
}: Pick<DeskChromeProps, 'state' | 'now' | 'onShortcuts' | 'onRememberOpen'>) {
  return (
    <aside className="desk-rail desk-rail-start">
      <ShortcutsWidget shortcuts={state.shortcuts} onChange={onShortcuts} />
      <CalendarWidget now={now} />
      <RememberWidget
        cards={state.cards}
        now={now.getTime()}
        onOpen={onRememberOpen}
      />
    </aside>
  )
}

function RailEnd({
  state,
  questCard,
  onTotp,
  onCodesHidden,
  onQuestOpen,
  onQuestDone,
  onQuestSkip,
  onDailyNote,
}: Pick<
  DeskChromeProps,
  | 'state'
  | 'questCard'
  | 'onTotp'
  | 'onCodesHidden'
  | 'onQuestOpen'
  | 'onQuestDone'
  | 'onQuestSkip'
  | 'onDailyNote'
>) {
  return (
    <aside className="desk-rail desk-rail-end">
      <TotpPanel
        accounts={state.totpAccounts}
        hidden={state.codesHidden}
        onHidden={onCodesHidden}
        onChange={onTotp}
      />
      <DailyQuestWidget
        questCard={questCard}
        onOpen={onQuestOpen}
        onDone={onQuestDone}
        onSkip={onQuestSkip}
      />
      <DailyNoteWidget value={state.dailyNote} onChange={onDailyNote} />
    </aside>
  )
}

function TopBar(
  props: Pick<DeskChromeProps, 'now' | 'state' | 'isPreview' | 'onSearchEngine' | 'onOpenSettings'>,
) {
  const { now, state, isPreview, onSearchEngine, onOpenSettings } = props
  return (
    <DeskTopBar
      now={now}
      streakCount={state.streakCount}
      searchEngine={state.searchEngine}
      previewLabel={isPreview ? 'پیش‌نمایش وب با دادهٔ نمونه' : null}
      onSearchEngine={onSearchEngine}
      onOpenSettings={onOpenSettings}
    />
  )
}

function SlidecraftLayout(props: DeskChromeProps) {
  const { now, state } = props
  return (
    <div className="desk-content desk-dashboard layout-slidecraft">
      <DeckHero now={now} streakCount={state.streakCount} />
      <TopBar {...props} />
      <RailStart {...props} />
      <IntentMain state={state} error={props.error} onCards={props.onCards} />
      <RailEnd {...props} />
    </div>
  )
}

function TideLayout(props: DeskChromeProps) {
  const { now } = props
  return (
    <div className="desk-content desk-dashboard layout-tide">
      <TideMasthead now={now} />
      <TopBar {...props} />
      <RailStart {...props} />
      <IntentMain state={props.state} error={props.error} onCards={props.onCards} />
      <RailEnd {...props} />
    </div>
  )
}

function DunelightLayout(props: DeskChromeProps) {
  return (
    <div className="desk-content desk-dashboard layout-dunelight">
      <TopBar {...props} />
      <RailStart {...props} />
      <IntentMain state={props.state} error={props.error} onCards={props.onCards} />
      <RailEnd {...props} />
    </div>
  )
}

function ObsidianLayout(props: DeskChromeProps) {
  return (
    <div className="desk-content desk-dashboard layout-obsidian">
      <TopBar {...props} />
      <RailStart {...props} />
      <IntentMain state={props.state} error={props.error} onCards={props.onCards} />
      <RailEnd {...props} />
    </div>
  )
}

function ClassicLayout(props: DeskChromeProps) {
  return (
    <div className="desk-content desk-dashboard">
      <TopBar {...props} />
      <RailStart {...props} />
      <IntentMain state={props.state} error={props.error} onCards={props.onCards} />
      <RailEnd {...props} />
    </div>
  )
}

export function ThemeDeskLayout(props: DeskChromeProps) {
  const theme = normalizeThemeId(props.state.uiThemeId)
  switch (theme) {
    case 'slidecraft':
      return <SlidecraftLayout {...props} />
    case 'tide':
      return <TideLayout {...props} />
    case 'dunelight':
      return <DunelightLayout {...props} />
    case 'obsidian':
      return <ObsidianLayout {...props} />
    default:
      return <ClassicLayout {...props} />
  }
}