import { useEffect, useMemo, useState } from 'react'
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
  onChange: (cards: IntentCard[]) => void
}) {
  const [typeFilter, setTypeFilter] = useState<CardType | 'all'>('all')
  const [intentFilter, setIntentFilter] = useState<Intent | 'all'>('all')
  const [showArchive, setShowArchive] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const visible = useMemo(() => {
    return cards.filter((card) => {
      if (showArchive) {
        if (card.status !== 'archived' && card.status !== 'done') return false
      } else if (card.status !== 'inbox') {
        return false
      }
      if (typeFilter !== 'all' && card.type !== typeFilter) return false
      if (intentFilter !== 'all' && card.intent !== intentFilter) return false
      return true
    })
  }, [cards, intentFilter, showArchive, typeFilter])

  const selected =
    visible.find((card) => card.id === selectedId) ?? visible[0] ?? null

  useEffect(() => {
    if (!selectedId && visible[0]) setSelectedId(visible[0].id)
    if (selectedId && !visible.some((card) => card.id === selectedId)) {
      setSelectedId(visible[0]?.id ?? null)
    }
  }, [selectedId, visible])

  function patchCard(id: string, partial: Partial<IntentCard>) {
    onChange(cards.map((card) => (card.id === id ? { ...card, ...partial } : card)))
  }

  async function addCard(draft: CardDraft) {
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
    onChange([card, ...cards])
    setSelectedId(card.id)
  }

  return (
    <Glass className="intent-board">
      <div className="intent-board-toolbar">
        <WidgetTitle
          eyebrow="صف لینک‌ها"
          title="برای بعد نگه داشته‌ای"
        />
        <div className="intent-board-toolbar-actions">
          <span className="intent-board-count">
            {visible.length > 0
              ? `${toFaDigits(visible.length)} لینک در صف`
              : 'صف خالی است'}
          </span>
          <BookmarkActions cards={cards} onChange={onChange} />
          <button
            type="button"
            className="intent-board-link-btn"
            onClick={() => setShowArchive((value) => !value)}
          >
            {showArchive ? 'بازگشت به صف' : 'انجام‌شده‌ها'}
          </button>
        </div>
      </div>

      <div className="intent-board-capture">
        <CaptureForm onSubmit={addCard} />
      </div>

      <div className="intent-board-filters">
        <FilterChip active={typeFilter === 'all'} onClick={() => setTypeFilter('all')}>
          همه
        </FilterChip>
        {CARD_TYPES.map((type) => (
          <FilterChip
            key={type}
            active={typeFilter === type}
            onClick={() => setTypeFilter(type)}
          >
            {TYPE_LABELS[type]}
          </FilterChip>
        ))}
        <span className="intent-board-filter-sep" aria-hidden />
        <FilterChip active={intentFilter === 'all'} onClick={() => setIntentFilter('all')}>
          همه نیت‌ها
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

      {visible.length === 0 ? (
        <div className="intent-board-empty">
          <p className="text-sm text-white/80">
            {showArchive ? 'هنوز کارتی را تمام نکرده‌ای.' : 'صف خالی است.'}
          </p>
          <p className="mt-2 text-xs leading-6 text-white/55">
            لینک را بالا بچسبان؛ نیت و یادداشت کوتاه کافی است.
          </p>
        </div>
      ) : (
        <div className="intent-board-panes">
          <div className="intent-board-list" role="listbox" aria-label="لیست کارت‌ها">
            {visible.map((card) => (
              <IntentListRow
                key={card.id}
                card={card}
                selected={selected?.id === card.id}
                onSelect={() => setSelectedId(card.id)}
              />
            ))}
          </div>
          <div className="intent-board-detail">
            {selected ? (
              <IntentCardView
                key={selected.id}
                card={selected}
                onOpen={() => {
                  patchCard(selected.id, { lastOpenedAt: Date.now() })
                  window.open(selected.url, '_blank', 'noopener,noreferrer')
                }}
                onDone={() => patchCard(selected.id, { status: 'done' })}
                onArchive={() => patchCard(selected.id, { status: 'archived' })}
                onNote={(note) => patchCard(selected.id, { note })}
                onIntent={(intent) => patchCard(selected.id, { intent })}
              />
            ) : (
              <p className="text-sm text-white/55">یک کارت را از لیست انتخاب کن.</p>
            )}
          </div>
        </div>
      )}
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
    <Glass className="desk-rail-widget">
      <WidgetTitle eyebrow="حافظه" title="یادت هست؟" />
      {stale.length === 0 ? (
        <p className="text-sm leading-7 text-white/65">
          فعلاً کارتی برای یادآوری نیست.
        </p>
      ) : (
        <div className="space-y-2">
          {stale.slice(0, 4).map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onOpen(card)}
              className="w-full rounded-2xl bg-white/8 px-3 py-2.5 text-right transition hover:bg-white/14"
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

function BookmarkActions({
  cards,
  onChange,
}: {
  cards: IntentCard[]
  onChange: (cards: IntentCard[]) => void
}) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const pending = cards.filter((card) => card.status === 'inbox' && card.intent === null).length

  async function importBookmarks() {
    setBusy(true)
    setMessage(null)
    try {
      if (!isExtensionRuntime()) {
        const card = await ingestBookmark({
          url: 'https://react.dev/reference/react',
          title: 'React Reference',
          description: 'مرجع هوک‌ها و APIهای ری‌اکت برای وقتی برگشتی.',
        })
        if (card) {
          const exists = cards.some((item) => item.id === card.id)
          onChange(exists ? cards.map((item) => (item.id === card.id ? card : item)) : [card, ...cards])
        }
        setMessage('بوکمارک نمونه اضافه شد.')
        return
      }
      const response = (await chrome.runtime.sendMessage({ type: 'import-bookmarks' })) as {
        imported?: number
      }
      setMessage(`${response.imported ?? 0} بوکمارک خوانده شد.`)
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
        {isExtensionRuntime() ? 'بوکمارک‌ها' : 'نمونه بوکمارک'}
      </button>
      {pending > 0 ? <span className="intent-board-pending">{toFaDigits(pending)} بدون نیت</span> : null}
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
      className={cn('intent-filter-chip', active && 'intent-filter-chip-active')}
    >
      {children}
    </button>
  )
}