import { SpeedWidget, MemoryWidget } from './Meters'
import { sectionId, upgradeDesk, visibleWidgets } from '@/shared/desk'
import { Fragment, memo } from 'react'
import { ClipboardWidget } from '@/newtab/ClipboardWidget'
import { IntentBoard, RememberWidget } from '@/newtab/IntentBoard'
import { SectionNav } from '@/newtab/SectionNav'
import { TasksWidget } from '@/newtab/TasksWidget'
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
  onClipboard: (items: AppState['clipboardItems']) => void
  onTasks: (tasks: AppState['tasks']) => void
  onCards: (cards: IntentCard[]) => Promise<boolean>
  onQuestOpen: () => void
  onQuestDone: () => void
  onQuestSkip: () => void
  onRememberOpen: (card: IntentCard) => void
  onOpenSettings: () => void
  onOpenWallpaper: () => void
}

const IntentMain = memo(
  function IntentMain({ state, error, onCards }: Pick<DeskChromeProps, 'state' | 'error' | 'onCards'>) {
    return (
      <section
        className="desk-main desk-section"
        id={sectionId('links')}
        tabIndex={-1}
        aria-labelledby="links-heading"
      >
        {error ? <p className="desk-inline-alert">{error}</p> : null}
        <IntentBoard cards={state.cards} onChange={onCards} />
      </section>
    )
  },
  (prev, next) =>
    prev.state.cards === next.state.cards && prev.onCards === next.onCards && prev.error === next.error,
)

function Rail({ side, ...props }: DeskChromeProps & { side: 'right' | 'left' }) {
  const { state, now } = props
  const panels = {
    speed: <SpeedWidget />,
    memory: <MemoryWidget />,
    shortcuts: <ShortcutsWidget shortcuts={state.shortcuts} onChange={props.onShortcuts} />,
    calendar: <CalendarWidget now={now} tasks={state.tasks} onTasks={props.onTasks} />,
    remember: <RememberWidget cards={state.cards} now={now.getTime()} onOpen={props.onRememberOpen} />,
    tasks: <TasksWidget tasks={state.tasks} onChange={props.onTasks} />,
    note: <DailyNoteWidget value={state.dailyNote} />,
    clipboard: (
      <ClipboardWidget
        items={state.clipboardItems}
        cards={state.cards}
        onChange={props.onClipboard}
        onSaveLink={async (card) => props.onCards([card, ...state.cards])}
      />
    ),
    codes: <TotpPanel state={state} />,
    quest: (
      <DailyQuestWidget
        canShuffle={state.cards.some((c) => c.status === 'inbox' && c.id !== props.questCard?.id)}
        questCard={props.questCard}
        onOpen={props.onQuestOpen}
        onDone={props.onQuestDone}
        onSkip={props.onQuestSkip}
      />
    ),
  }
  const ids = upgradeDesk(state.desk)[side]
  return (
    <aside
      className={'desk-rail desk-rail-' + (side === 'right' ? 'start' : 'end')}
      aria-label={side === 'right' ? 'ستون راست' : 'ستون چپ'}
    >
      {ids.map((id) => (
        <div key={id} id={sectionId(id)} className="desk-section" tabIndex={-1}>
          <Fragment>{panels[id]}</Fragment>
        </div>
      ))}
    </aside>
  )
}

function TopBar(
  props: Pick<
    DeskChromeProps,
    'now' | 'state' | 'isPreview' | 'onSearchEngine' | 'onOpenSettings' | 'onOpenWallpaper'
  >,
) {
  const { now, state, isPreview, onSearchEngine, onOpenSettings, onOpenWallpaper } = props
  return (
    <>
      <DeskTopBar
        now={now}
        streakCount={state.streakCount}
        searchEngine={state.searchEngine}
        previewLabel={isPreview ? 'پیش‌نمایش وب با دادهٔ نمونه' : null}
        onSearchEngine={onSearchEngine}
        onOpenSettings={onOpenSettings}
        onOpenWallpaper={onOpenWallpaper}
      />
      <SectionNav widgetIds={visibleWidgets(state.desk)} />
    </>
  )
}

function SlidecraftLayout(props: DeskChromeProps) {
  const { now, state } = props
  return (
    <div className="desk-content desk-dashboard layout-slidecraft">
      <DeckHero name={state.desk?.name} now={now} streakCount={state.streakCount} />
      <TopBar {...props} />
      <Rail side="right" {...props} />
      <IntentMain state={state} error={props.error} onCards={props.onCards} />
      <Rail side="left" {...props} />
    </div>
  )
}

function TideLayout(props: DeskChromeProps) {
  const { now } = props
  return (
    <div className="desk-content desk-dashboard layout-tide">
      <TideMasthead now={now} />
      <TopBar {...props} />
      <Rail side="right" {...props} />
      <IntentMain state={props.state} error={props.error} onCards={props.onCards} />
      <Rail side="left" {...props} />
    </div>
  )
}

function DunelightLayout(props: DeskChromeProps) {
  return (
    <div className="desk-content desk-dashboard layout-dunelight">
      <TopBar {...props} />
      <Rail side="right" {...props} />
      <IntentMain state={props.state} error={props.error} onCards={props.onCards} />
      <Rail side="left" {...props} />
    </div>
  )
}

function ObsidianLayout(props: DeskChromeProps) {
  return (
    <div className="desk-content desk-dashboard layout-obsidian">
      <TopBar {...props} />
      <Rail side="right" {...props} />
      <IntentMain state={props.state} error={props.error} onCards={props.onCards} />
      <Rail side="left" {...props} />
    </div>
  )
}

function ClassicLayout(props: DeskChromeProps) {
  return (
    <div className="desk-content desk-dashboard">
      <TopBar {...props} />
      <Rail side="right" {...props} />
      <IntentMain state={props.state} error={props.error} onCards={props.onCards} />
      <Rail side="left" {...props} />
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
