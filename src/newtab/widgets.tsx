import { useState, useRef } from 'react'
import { relativeAge } from '@/shared/format'
import { saveNote } from '@/shared/storage'
import { Sparkles, Shuffle, Check, ArrowUpLeft, Plus, Search, Settings2, Trash2 } from 'lucide-react'
import { Favicon } from '@/components/Favicon'
import { Glass, WidgetTitle } from '@/components/Glass'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { wallpaperUrl } from '@/shared/assets'
import { greetingForHour, pad2, toFaDigits } from '@/shared/format'
import { WALLPAPER_LABELS } from '@/shared/labels'
import type { WallpaperId } from '@/shared/types'
import {
  formatJalaliLong,
  jalaliMonthGrid,
  jalaliMonthName,
  toJalali,
  weekdayLabels,
} from '@/shared/jalali'
import { SEARCH_LABELS, SEARCH_URLS } from '@/shared/labels'
import { THEME_BLURBS, THEME_LABELS, THEME_SWATCH, UI_THEMES, type UiThemeId } from '@/shared/themes'
import { createShortcutId } from '@/shared/storage'
import type { SearchEngine, Shortcut } from '@/shared/types'
import { normalizeHttpUrl, titleFromUrl } from '@/shared/urls'
import { cn } from 'cn'

export function DeckHero({ name, now, streakCount }: { name?: string; now: Date; streakCount: number }) {
  return (
    <div className="deck-hero" aria-hidden={false}>
      <p className="deck-hero-eyebrow">
        {greetingForHour(now.getHours())} {name}
      </p>
      <h1 dir="ltr" className="deck-hero-title">
        {toFaDigits(`${pad2(now.getHours())}:${pad2(now.getMinutes())}`)}
      </h1>
      <p className="deck-hero-lead">{formatJalaliLong(now)}</p>
      <div className="night-sign">
        <img src="./favicon.svg" width="38" alt="" />
        <strong>شب‌تاب</strong>
      </div>
      {streakCount > 0 && <p className="deck-hero-streak">{toFaDigits(streakCount)} روز پشت سر هم</p>}
    </div>
  )
}

export function TideMasthead({ now }: { now: Date }) {
  return (
    <header className="tide-masthead">
      <p className="tide-mast-eyebrow">شب‌تاب · دفتر لینک‌ها</p>
      <h2 className="tide-mast-title">{formatJalaliLong(now)}</h2>
      <p className="tide-mast-rule" aria-hidden />
    </header>
  )
}

export function DeskSettingsTrigger({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="desk-settings-trigger" onClick={onClick} aria-haspopup="dialog">
      <Settings2 className="size-4 shrink-0" aria-hidden />
      <span>تنظیمات</span>
    </button>
  )
}

export function SearchEngineSettings({
  engine,
  onEngine,
}: {
  engine: SearchEngine
  onEngine: (engine: SearchEngine) => void
}) {
  return (
    <section className="desk-settings-block">
      <WidgetTitle eyebrow="جست‌وجو" title="موتور پیش‌فرض" />
      <p className="mb-3 text-[11px] leading-5 text-white/55">
        دکمه‌های کنار نوار جست‌وجو در تب جدید با همین انتخاب باز می‌شوند.
      </p>
      <div className="desk-settings-engine-row">
        {(Object.keys(SEARCH_LABELS) as SearchEngine[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onEngine(item)}
            className={cn('desk-topbar-engine', engine === item && 'desk-topbar-engine-active')}
          >
            {SEARCH_LABELS[item]}
          </button>
        ))}
      </div>
    </section>
  )
}

export function DeskTopBar({
  now,
  streakCount,
  searchEngine,
  previewLabel,
  onSearchEngine,
  onOpenSettings,
}: {
  now: Date
  streakCount: number
  searchEngine: SearchEngine
  previewLabel: string | null
  onSearchEngine: (engine: SearchEngine) => void
  onOpenSettings: () => void
}) {
  const [query, setQuery] = useState('')

  return (
    <header className="desk-topbar glass">
      <DeskSettingsTrigger onClick={onOpenSettings} />
      <div className="desk-topbar-clock">
        <p className="desk-topbar-greeting">{greetingForHour(now.getHours())}</p>
        <p className="desk-topbar-time">
          {toFaDigits(`${pad2(now.getHours())}:${pad2(now.getMinutes())}`)}
        </p>
        <p className="desk-topbar-date">{formatJalaliLong(now)}</p>
        <p className="desk-topbar-streak">
          {streakCount > 0 ? `${toFaDigits(streakCount)} روز زنجیره` : 'امروز از یه لینک شروع کن'}
        </p>
      </div>

      <p className="desk-topbar-time-dune">
        {toFaDigits(`${pad2(now.getHours())}:${pad2(now.getMinutes())}`)} · {formatJalaliLong(now)}
      </p>

      <form
        className="desk-topbar-search"
        onSubmit={(event) => {
          event.preventDefault()
          const trimmed = query.trim()
          if (!trimmed) return
          window.location.href = `${SEARCH_URLS[searchEngine]}${encodeURIComponent(trimmed)}`
        }}
      >
        <Search className="size-4 shrink-0 text-white/55" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="جست‌وجو در وب…"
          className="h-9 flex-1 border-0 bg-transparent text-white shadow-none placeholder:text-white/40 focus-visible:ring-0"
        />
        <div className="desk-topbar-engines">
          {(Object.keys(SEARCH_LABELS) as SearchEngine[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onSearchEngine(item)}
              className={cn('desk-topbar-engine', searchEngine === item && 'desk-topbar-engine-active')}
            >
              {SEARCH_LABELS[item]}
            </button>
          ))}
        </div>
      </form>

      <div className="desk-topbar-meta">
        <p className="desk-topbar-brand">شب‌تاب</p>
        {previewLabel ? <span className="desk-topbar-badge">{previewLabel}</span> : null}
      </div>
    </header>
  )
}

export function ClockWidget({ now, streakCount }: { now: Date; streakCount: number }) {
  return (
    <Glass className="flex min-h-[168px] flex-col justify-between">
      <WidgetTitle eyebrow={greetingForHour(now.getHours())} title="امروز" />
      <div>
        <p className="text-[3.25rem] font-semibold leading-none tracking-tight text-white">
          {toFaDigits(`${pad2(now.getHours())}:${pad2(now.getMinutes())}`)}
        </p>
        <p className="mt-2 text-sm text-white/70">{formatJalaliLong(now)}</p>
        <p className="accent-text mt-2 text-xs">
          {streakCount > 0 ? `${toFaDigits(streakCount)} روز پشت سر هم` : 'امروز با یه لینک شروع کن'}
        </p>
      </div>
    </Glass>
  )
}

export function SearchWidget({
  engine,
  onEngine,
}: {
  engine: SearchEngine
  onEngine: (engine: SearchEngine) => void
}) {
  const [query, setQuery] = useState('')

  return (
    <Glass className="flex min-h-[168px] flex-col justify-between">
      <WidgetTitle eyebrow="جست‌وجو" title="هر چه می‌خواهی پیدا کن" />
      <form
        className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-2"
        onSubmit={(event) => {
          event.preventDefault()
          const trimmed = query.trim()
          if (!trimmed) return
          window.location.href = `${SEARCH_URLS[engine]}${encodeURIComponent(trimmed)}`
        }}
      >
        <Search className="size-4 text-white/60" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="جست‌وجو در وب"
          className="h-8 border-0 bg-transparent text-white shadow-none placeholder:text-white/45 focus-visible:ring-0"
        />
      </form>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {(Object.keys(SEARCH_LABELS) as SearchEngine[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onEngine(item)}
            className={cn(
              'rounded-full px-3 py-1 text-xs',
              engine === item ? 'accent-fill' : 'bg-white/10 text-white/75',
            )}
          >
            {SEARCH_LABELS[item]}
          </button>
        ))}
      </div>
    </Glass>
  )
}

export function ThemePickerWidget({
  themeId,
  onChange,
  embedded = false,
}: {
  themeId: UiThemeId
  onChange: (id: UiThemeId) => void
  embedded?: boolean
}) {
  const body = (
    <>
      <WidgetTitle eyebrow="ظاهر" title="حال و هوا" />
      <p className="mb-3 text-[11px] leading-5 text-white/55">
        یکی رو انتخاب کن و تغییرش رو همون لحظه ببین.
      </p>
      <div className="theme-picker">
        {UI_THEMES.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={cn('theme-picker-card', themeId === id && 'theme-picker-card-active')}
            aria-pressed={themeId === id}
          >
            <span className="theme-picker-swatch block" style={{ background: THEME_SWATCH[id] }} />
            <span className="theme-picker-body">
              <span className="theme-picker-name">{THEME_LABELS[id]}</span>
              <span className="theme-picker-blurb">{THEME_BLURBS[id]}</span>
            </span>
          </button>
        ))}
      </div>
    </>
  )
  if (embedded) {
    return <section className="desk-settings-block theme-picker-widget">{body}</section>
  }
  return <Glass className="desk-rail-widget theme-picker-widget">{body}</Glass>
}

export function WallpaperWidget({
  wallpaperId,
  onChange,
  embedded = false,
}: {
  wallpaperId: WallpaperId
  onChange: (id: WallpaperId) => void
  embedded?: boolean
}) {
  const body = (
    <>
      <WidgetTitle eyebrow="عکس" title="پس‌زمینه" />
      <div className="wallpaper-grid">
        {(Object.keys(WALLPAPER_LABELS) as WallpaperId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={cn('wallpaper-tile', wallpaperId === id && 'wallpaper-tile-active')}
          >
            <span
              className="wallpaper block h-14"
              style={{ backgroundImage: `url("${wallpaperUrl(id)}")` }}
            />
            <span className="wallpaper-tile-label">{WALLPAPER_LABELS[id]}</span>
          </button>
        ))}
      </div>
    </>
  )
  if (embedded) {
    return <section className="desk-settings-block wallpaper-widget-dune">{body}</section>
  }
  return (
    <Glass className="desk-rail-widget desk-rail-widget-compact wallpaper-widget-dune">{body}</Glass>
  )
}

export function ShortcutsWidget({
  shortcuts,
  onChange,
}: {
  shortcuts: Shortcut[]
  onChange: (shortcuts: Shortcut[]) => void
}) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [error, setError] = useState<string | null>(null)

  return (
    <Glass className="desk-rail-widget">
      <WidgetTitle
        eyebrow="میانبر"
        title="دم‌دست"
        action={
          <Button
            type="button"
            size="sm"
            className="rounded-full bg-white/12 text-white hover:bg-white/20"
            onClick={() => setOpen(true)}
          >
            <Plus />
            افزودن
          </Button>
        }
      />
      {shortcuts.length === 0 ? (
        <p className="text-sm text-white/60">سایت‌های همیشگیت رو اینجا بذار.</p>
      ) : (
        <div className="shortcut-grid">
          {shortcuts.map((shortcut) => (
            <div key={shortcut.id} className="group relative">
              <a
                href={shortcut.url}
                className="flex flex-col items-center gap-2 rounded-2xl bg-white/8 px-2 py-3 text-center transition hover:bg-white/14"
              >
                <Favicon url={shortcut.url} size={32} />
                <span className="w-full truncate text-xs text-white/85">{shortcut.title}</span>
              </a>
              <button
                type="button"
                className="absolute top-1 left-1 hidden rounded-full bg-black/40 p-1 text-white group-hover:block"
                onClick={() => onChange(shortcuts.filter((item) => item.id !== shortcut.id))}
                aria-label={`حذف ${shortcut.title}`}
              >
                <Trash2 className="size-3" />
              </button>
            </div>
          ))}
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="border-white/10 bg-[color-mix(in_srgb,var(--desk-base)_85%,#173044)] text-white">
          <DialogHeader>
            <DialogTitle>میانبر تازه</DialogTitle>
            <DialogDescription className="text-white/60">
              اسم و آدرس سایتی رو که زیاد بهش سر می‌زنی بنویس.
            </DialogDescription>
          </DialogHeader>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="نام"
            className="border-white/15 bg-white/8 text-white"
          />
          <Input
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://..."
            dir="ltr"
            className="border-white/15 bg-white/8 text-white"
          />
          {error ? <p className="text-xs text-amber-200">{error}</p> : null}
          <Button
            type="button"
            className="accent-fill hover:brightness-105"
            onClick={() => {
              const normalized = normalizeHttpUrl(url)
              if (!normalized) {
                setError('آدرس سایت رو کامل بنویس.')
                return
              }
              onChange([
                ...shortcuts,
                {
                  id: createShortcutId(),
                  title: title.trim() || titleFromUrl(normalized),
                  url: normalized,
                },
              ])
              setTitle('')
              setUrl('')
              setError(null)
              setOpen(false)
            }}
          >
            ذخیره میانبر
          </Button>
        </DialogContent>
      </Dialog>
    </Glass>
  )
}

export function CalendarWidget({ now }: { now: Date }) {
  const jalali = toJalali(now)
  const cells = jalaliMonthGrid(now)

  return (
    <Glass className="desk-rail-widget desk-rail-widget-compact calendar-widget">
      <WidgetTitle
        eyebrow="تقویم"
        title={`${jalaliMonthName(jalali.month)} ${toFaDigits(jalali.year)}`}
      />
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-white/50">
        {weekdayLabels().map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
        {cells.map((day, index) => (
          <span
            key={`${day ?? 'empty'}-${index}`}
            className={cn(
              'rounded-full py-1',
              day === jalali.day ? 'accent-fill font-semibold' : 'text-white/80',
            )}
          >
            {day ? toFaDigits(day) : ''}
          </span>
        ))}
      </div>
    </Glass>
  )
}

export function DailyQuestWidget({
  questCard,
  canShuffle,
  onOpen,
  onDone,
  onSkip,
}: {
  questCard: {
    id: string
    title: string
    note: string
    createdAt: number
    lastOpenedAt: number | null
  } | null
  canShuffle: boolean
  onOpen: () => void
  onDone: () => void
  onSkip: () => void
}) {
  return (
    <Glass className="desk-rail-widget fortune">
      <h2>
        <Sparkles size={18} />
        فال لینک
      </h2>
      {questCard ? (
        <>
          <button
            key={questCard.id}
            className="fortune-link card-enter"
            onClick={onOpen}
            aria-live="polite"
          >
            <span>
              {questCard.lastOpenedAt ? 'آخرین بازدید' : 'ذخیره‌شده'} ·{' '}
              {relativeAge(questCard.lastOpenedAt ?? questCard.createdAt)}
            </span>
            <strong>
              <bdi>{questCard.title}</bdi>
              <ArrowUpLeft size={16} />
            </strong>
            <small>{questCard.note || 'یه نگاه دیگه بهش بنداز.'}</small>
          </button>
          <div className="fortune-actions">
            {canShuffle && (
              <button onClick={onSkip}>
                <Shuffle size={15} />
                یکی دیگه
              </button>
            )}
            <button onClick={onDone}>
              <Check size={15} />
              انجام شد
            </button>
          </div>
        </>
      ) : (
        <p>یه لینک ذخیره کن تا برات فال بگیرم.</p>
      )}
    </Glass>
  )
}

export function DailyNoteWidget({ value }: { value: string }) {
  const [draft, setDraft] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const generation = useRef(0)
  async function write(text: string) {
    const token = ++generation.current
    setDraft(text)
    setFailed(false)
    try {
      await saveNote(text)
      if (generation.current === token) setDraft(null)
    } catch {
      if (generation.current === token) setFailed(true)
    }
  }
  return (
    <Glass className="desk-rail-widget desk-rail-widget-note flex flex-col">
      <WidgetTitle eyebrow="یادداشت" title="یادداشت من" />
      {failed && draft !== null && (
        <button className="text-xs text-amber-200" onClick={() => void write(draft)}>
          ذخیره نشد، دوباره تلاش کن
        </button>
      )}
      <Textarea
        value={draft ?? value}
        onChange={(event) => void write(event.target.value)}
        placeholder="چی توی ذهنته؟"
        className="min-h-24 flex-1 rounded-2xl border-white/10 bg-white/8 text-white placeholder:text-white/45"
      />
    </Glass>
  )
}

export function StatusScreen({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Glass className="max-w-md text-center">
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm leading-7 text-white/70">{body}</p>
      </Glass>
    </div>
  )
}
