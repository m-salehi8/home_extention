import { useMemo, useState } from 'react'
import { Star, Search, Plus, SlidersHorizontal, X, Archive, Import } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { CaptureForm } from '@/components/CaptureForm'
import { Glass, WidgetTitle } from '@/components/Glass'
import { IntentCardView } from '@/components/IntentCardView'
import { IntentListRow } from '@/components/IntentListRow'
import { RESURFACE_AFTER_DAYS } from '@/shared/defaults'
import { daysBetween, toFaDigits } from '@/shared/format'
import { ingestBookmark } from '@/shared/bookmark'
import { INTENT_LABELS, TYPE_LABELS, intentLabel } from '@/shared/labels'
import { createCardId, isExtensionRuntime } from '@/shared/storage'
import {
  CARD_TYPES,
  INTENTS,
  type CardDraft,
  type CardType,
  type Intent,
  type IntentCard,
} from '@/shared/types'
import { faviconForUrl } from '@/shared/urls'
import { cn } from 'cn'

export function IntentBoard({
  cards,
  onChange,
}: {
  cards: IntentCard[]
  onChange: (cards: IntentCard[]) => Promise<boolean>
}) {
  const [typeFilter, setTypeFilter] = useState<CardType | 'all'>('all')
  const [intentFilter, setIntentFilter] = useState<Intent | 'all'>('all')
  const [showArchive, setShowArchive] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(false)
  const [composer, setComposer] = useState<IntentCard | 'new' | null>(null)
  const [deleting, setDeleting] = useState<IntentCard | null>(null)
  const [stars, setStars] = useState(false)
  const [oldest, setOldest] = useState(false)
  const [limit, setLimit] = useState(60)
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return cards
      .filter((card) => {
        if (stars && !card.starred) return false
        if (
          term &&
          ![card.title, card.note, card.url, card.description, card.excerpt].some((field) =>
            field.toLowerCase().includes(term),
          )
        )
          return false
        if (showArchive) {
          if (card.status !== 'archived' && card.status !== 'done') return false
        } else if (card.status !== 'inbox') {
          return false
        }
        if (typeFilter !== 'all' && card.type !== typeFilter) return false
        if (intentFilter !== 'all' && card.intent !== intentFilter) return false
        return true
      })
      .sort((a, b) => (oldest ? a.createdAt - b.createdAt : b.createdAt - a.createdAt))
  }, [cards, intentFilter, showArchive, typeFilter, query, stars, oldest])

  const selected = selectedId ? cards.find((card) => card.id === selectedId) : null

  function patchCard(id: string, partial: Partial<IntentCard>) {
    onChange(cards.map((card) => (card.id === id ? { ...card, ...partial } : card)))
  }

  async function addCard(draft: CardDraft) {
    if (composer && composer !== 'new') {
      const live = cards.find((card) => card.id === composer.id)
      if (
        !live ||
        live.url !== composer.url ||
        live.title !== composer.title ||
        live.note !== composer.note ||
        live.intent !== composer.intent ||
        live.type !== composer.type
      ) {
        throw new Error('stale card')
      }
      const edited = cards.map((item) =>
        item.id === composer.id
          ? {
              ...item,
              title: draft.title,
              url: draft.url,
              note: draft.note,
              type: draft.type,
              intent: draft.intent,
              favicon: faviconForUrl(draft.url),
              description: item.url === draft.url ? item.description : '',
              excerpt: item.url === draft.url ? draft.excerpt : '',
            }
          : item,
      )
      if (!(await onChange(edited))) throw new Error('save')
      setSelectedId(null)
      setComposer(null)
      setQuery('')
      setTypeFilter('all')
      setIntentFilter('all')
      return
    }
    const card: IntentCard = {
      id: createCardId(),
      url: draft.url,
      title: draft.title,
      favicon: faviconForUrl(draft.url),
      type: draft.type,
      intent: draft.intent,
      note: draft.note,
      excerpt: draft.excerpt,
      description: '',
      source: 'manual',
      createdAt: Date.now(),
      lastOpenedAt: null,
      status: 'inbox',
    }
    if (!(await onChange([card, ...cards]))) throw new Error('save')
    setTypeFilter('all')
    setIntentFilter('all')
    setStars(false)
    setShowArchive(false)
    setComposer(null)
    setQuery('')
    setSelectedId(null)
  }

  return (
    <Glass className="intent-board">
      <div className="intent-board-toolbar">
        <WidgetTitle title={showArchive ? 'بایگانی' : 'لینک‌های من'} titleId="links-heading" />
        <div className="intent-board-toolbar-actions">
          <BookmarkActions />
          <button
            type="button"
            className="intent-board-link-btn"
            onClick={() => {
              setShowArchive(!showArchive)
              setLimit(60)
            }}
          >
            <Archive size={15} />
            {showArchive ? 'لینک‌های من' : 'بایگانی'}
          </button>
          <button type="button" className="add-link accent-fill" onClick={() => setComposer('new')}>
            <Plus size={16} />
            لینک جدید
          </button>
        </div>
      </div>
      <Dialog
        open={!!composer}
        onOpenChange={(open) => {
          if (!open) setComposer(null)
        }}
      >
        <DialogContent className="desk-settings-dialog max-h-[90vh] overflow-auto">
          <DialogTitle>{composer === 'new' ? 'برای بعد نگهش دار' : 'ویرایش لینک'}</DialogTitle>
          <CaptureForm
            initial={composer && composer !== 'new' ? composer : undefined}
            onSubmit={addCard}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
      >
        <DialogContent className="desk-settings-dialog">
          <DialogTitle>این لینک رو برای همیشه پاک کنم؟</DialogTitle>
          <p className="break-words">{deleting?.title}</p>
          <div className="flex gap-4">
            <button className="intent-chip" onClick={() => setDeleting(null)}>
              انصراف
            </button>
            <button
              className="text-red-300"
              onClick={async () => {
                if (await onChange(cards.filter((item) => item.id !== deleting?.id))) setDeleting(null)
              }}
            >
              حذف دائمی
            </button>
          </div>
        </DialogContent>
      </Dialog>
      <div className="library-search">
        <Search size={17} aria-hidden />
        <label className="sr-only" htmlFor="library-search">
          جست‌وجو در لینک‌ها و یادداشت‌ها
        </label>
        <input
          id="library-search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setLimit(60)
          }}
          placeholder="توی لینک‌ها و یادداشت‌ها بگرد…"
        />
        {query && (
          <button type="button" aria-label="پاک کردن جست‌وجو" onClick={() => setQuery('')}>
            <X size={15} />
          </button>
        )}
        <button
          type="button"
          className="star-filter"
          title="فقط ستاره‌دارها"
          aria-label="فقط ستاره‌دارها"
          aria-pressed={stars}
          onClick={() => setStars(!stars)}
        >
          <Star size={17} fill={stars ? 'currentColor' : 'none'} />
        </button>
        <button
          type="button"
          className="filter-trigger"
          aria-expanded={filters}
          aria-controls="library-filters"
          onClick={() => setFilters(!filters)}
        >
          <SlidersHorizontal size={15} /> فیلتر{' '}
          {typeFilter !== 'all' || intentFilter !== 'all' ? '•' : ''}
        </button>
      </div>
      {filters && (
        <div className="intent-board-filters" id="library-filters" role="group" aria-label="فیلتر لینک‌ها">
          <FilterChip active={typeFilter === 'all'} onClick={() => setTypeFilter('all')}>
            همه
          </FilterChip>
          {CARD_TYPES.map((type) => (
            <FilterChip key={type} active={typeFilter === type} onClick={() => setTypeFilter(type)}>
              {TYPE_LABELS[type]}
            </FilterChip>
          ))}
          <span className="intent-board-filter-sep" aria-hidden />
          <FilterChip active={intentFilter === 'all'} onClick={() => setIntentFilter('all')}>
            همهٔ کارها
          </FilterChip>
          {INTENTS.map((intent) => (
            <FilterChip
              key={intent}
              active={intentFilter === intent}
              onClick={() => setIntentFilter(intent)}
            >
              {INTENT_LABELS[intent]}
            </FilterChip>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="intent-board-empty">
          <p className="text-sm text-white/80">
            <img src="./favicon.svg" className="mx-auto mb-3" width="62" alt="" />
            {stars || query || typeFilter !== 'all' || intentFilter !== 'all'
              ? stars && !query && typeFilter === 'all' && intentFilter === 'all'
                ? 'هنوز اینجا لینکی ستاره‌دار نکردی'
                : 'چیزی با این مشخصات پیدا نکردم'
              : showArchive
                ? 'هنوز چیزی بایگانی نکردی'
                : 'اولین لینک رو اینجا بذار'}
          </p>
          <p className="mt-2 text-xs leading-6 text-white/55">
            <button
              className="intent-chip"
              onClick={() => {
                if (stars || query || typeFilter !== 'all' || intentFilter !== 'all') {
                  setStars(false)
                  setQuery('')
                  setTypeFilter('all')
                  setIntentFilter('all')
                } else if (showArchive) setShowArchive(false)
                else setComposer('new')
              }}
            >
              {stars || query || typeFilter !== 'all' || intentFilter !== 'all'
                ? 'پاک کردن فیلترها'
                : showArchive
                  ? 'لینک‌های من'
                  : 'افزودن لینک'}
            </button>
          </p>
        </div>
      ) : (
        <div className="dense-library">
          <div className="dense-heading">
            <span>{toFaDigits(visible.length)} لینک</span>
            <button type="button" onClick={() => setOldest(!oldest)}>
              {oldest ? 'قدیمی‌ترین‌ها اول ↑' : 'جدیدترین‌ها اول ↓'}
            </button>
          </div>
          <div
            className="dense-scroll"
            role="list"
            aria-label="فهرست لینک‌ها"
            key={[query, oldest, stars, showArchive, typeFilter, intentFilter].join(':')}
          >
            {visible.slice(0, limit).map((card) => (
              <IntentListRow
                key={card.id}
                card={card}
                onStar={() => patchCard(card.id, { starred: !card.starred })}
                onVisit={() => patchCard(card.id, { lastOpenedAt: Date.now() })}
                onSelect={() => setSelectedId(card.id)}
              />
            ))}
            {visible.length > limit && (
              <button className="intent-chip" onClick={() => setLimit(limit + 60)}>
                نمایش بیشتر
              </button>
            )}
          </div>
        </div>
      )}
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null)
        }}
      >
        <DialogContent className="desk-settings-dialog row-dialog max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogTitle className="sr-only">جزئیات لینک</DialogTitle>
          {selected && (
            <IntentCardView
              key={selected.id}
              card={selected}
              onOpen={() => {
                patchCard(selected.id, { lastOpenedAt: Date.now() })
                window.open(selected.url, '_blank', 'noopener,noreferrer')
              }}
              onStar={() => patchCard(selected.id, { starred: !selected.starred })}
              onEdit={() => {
                setSelectedId(null)
                setComposer(selected)
              }}
              onRestore={() => {
                setSelectedId(null)
                patchCard(selected.id, { status: 'inbox' })
              }}
              onDelete={() => {
                setSelectedId(null)
                setDeleting(selected)
              }}
              onDone={() => {
                setSelectedId(null)
                patchCard(selected.id, { status: 'done' })
              }}
              onArchive={() => {
                setSelectedId(null)
                patchCard(selected.id, { status: 'archived' })
              }}
              onNote={(note) => patchCard(selected.id, { note })}
              onIntent={(intent) => patchCard(selected.id, { intent })}
            />
          )}
        </DialogContent>
      </Dialog>
    </Glass>
  )
}

export function RememberWidget({
  cards,
  now,
  onOpen,
}: {
  cards: IntentCard[]
  now: number
  onOpen: (card: IntentCard) => void
}) {
  const stale = cards.filter((card) => {
    if (card.status !== 'inbox') return false
    const anchor = card.lastOpenedAt ?? card.createdAt
    return daysBetween(anchor, now) >= RESURFACE_AFTER_DAYS
  })

  return (
    <Glass className="desk-rail-widget" aria-labelledby="remember-heading">
      <WidgetTitle eyebrow="حافظه" title="یادته؟" titleId="remember-heading" />
      {stale.length === 0 ? (
        <p className="text-sm leading-7 text-white/65">لینک‌هایی که سه روز بهشون سر نزدی اینجا میان.</p>
      ) : (
        <div className="space-y-2">
          {stale.slice(0, 4).map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onOpen(card)}
              className="remember-item w-full rounded-2xl bg-white/8 px-3 py-2.5 text-right transition hover:bg-white/14"
            >
              <p className="truncate text-sm font-medium text-white">{card.title}</p>
              <p className="mt-0.5 truncate text-xs text-white/60">
                {intentLabel(card.intent)}
                {card.note ? ` — ${card.note}` : ''}
              </p>
            </button>
          ))}
        </div>
      )}
    </Glass>
  )
}

function BookmarkActions() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function importBookmarks() {
    setBusy(true)
    setMessage(null)
    try {
      if (!isExtensionRuntime()) {
        await ingestBookmark({
          url: 'https://react.dev/reference/react',
          title: 'React Reference',
          description: 'مرجع هوک‌ها و APIهای ری‌اکت برای وقتی برگشتی.',
        })
        setMessage('بوکمارک نمونه اضافه شد.')
        return
      }
      const response = (await chrome.runtime.sendMessage({ type: 'import-bookmarks' })) as {
        imported?: number
      }
      if (response.imported === undefined) throw new Error('import')
      setMessage(
        response.imported
          ? `${toFaDigits(response.imported)} لینک اضافه شد.`
          : 'همهٔ بوکمارک‌ها اینجان.',
      )
    } catch {
      setMessage('خواندن بوکمارک‌ها انجام نشد.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="intent-board-bookmarks">
      <button
        type="button"
        className="intent-board-link-btn"
        disabled={busy}
        onClick={() => void importBookmarks()}
      >
        <Import size={15} />
        {busy ? 'در حال افزودن…' : isExtensionRuntime() ? 'افزودن بوکمارک‌ها' : 'بوکمارک نمونه'}
      </button>

      {message ? <span className="intent-board-msg">{message}</span> : null}
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn('intent-filter-chip', active && 'intent-filter-chip-active')}
    >
      {children}
    </button>
  )
}
