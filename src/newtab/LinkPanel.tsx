import { useMemo, useState } from 'react'
import { CaptureForm } from '@/components/CaptureForm'
import { QrCard } from '@/components/QrCard'
import { ingestBookmark } from '@/shared/bookmark'
import { INTENT_LABELS, TYPE_LABELS, intentLabel } from '@/shared/labels'
import { createCardId, isExtensionRuntime } from '@/shared/storage'
import { CARD_TYPES, INTENTS, type CardDraft, type CardType, type IntentCard } from '@/shared/types'
import { hostFromUrl, toFaDigits } from '@/shared/format'

export function LinkPanel({
  cards,
  onChange,
}: {
  cards: IntentCard[]
  onChange: (cards: IntentCard[]) => void
}) {
  const [typeFilter, setTypeFilter] = useState<CardType | 'all'>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showDone, setShowDone] = useState(false)
  const [qrId, setQrId] = useState<string | null>(null)

  const visible = useMemo(() => {
    return cards.filter((card) => {
      if (showDone ? card.status === 'inbox' : card.status !== 'inbox') return false
      if (typeFilter !== 'all' && card.type !== typeFilter) return false
      return true
    })
  }, [cards, showDone, typeFilter])

  const selected = visible.find((card) => card.id === selectedId) ?? visible[0] ?? null

  function patchCard(id: string, partial: Partial<IntentCard>) {
    onChange(cards.map((card) => (card.id === id ? { ...card, ...partial } : card)))
  }

  async function addCard(draft: CardDraft) {
    const card: IntentCard = {
      id: createCardId(),
      url: draft.url,
      title: draft.title,
      favicon: '',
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
    <section className="panel">
      <div className="center-head">
        <div>
          <p className="kicker">صف لینک‌ها</p>
          <h2>برای بعد نگه داشته‌ای</h2>
          <p className="kicker" style={{ marginTop: 6 }}>
            {visible.length > 0
              ? `${toFaDigits(visible.length)} لینک هنوز منتظر تواند`
              : 'صف خلوت است، یک لینک تازه بچسبان'}
          </p>
        </div>
        <div className="filters">
          <button type="button" className="filter" aria-pressed={typeFilter === 'all'} onClick={() => setTypeFilter('all')}>
            همه
          </button>
          {CARD_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className="filter"
              aria-pressed={typeFilter === type}
              onClick={() => setTypeFilter(type)}
            >
              {TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </div>

      <CaptureForm onSubmit={addCard} />

      <div className="actions">
        <button type="button" className="text-btn" onClick={() => setShowDone((value) => !value)}>
          {showDone ? 'بازگشت به صف' : 'تمام‌شده‌ها'}
        </button>
        <button
          type="button"
          className="text-btn"
          onClick={() => {
            if (!isExtensionRuntime()) {
              void ingestBookmark({
                url: 'https://react.dev/reference/react',
                title: 'React Reference',
                description: 'مرجع ری‌اکت',
              }).then((card) => {
                if (!card) return
                const exists = cards.some((item) => item.id === card.id)
                onChange(exists ? cards.map((item) => (item.id === card.id ? card : item)) : [card, ...cards])
              })
              return
            }
            void chrome.runtime.sendMessage({ type: 'import-bookmarks' })
          }}
        >
          آوردن بوکمارک‌ها
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="kicker">این بخش خالی است.</p>
      ) : (
        visible.map((card, index) => {
          const active = selected?.id === card.id
          return (
            <div key={card.id}>
              <button
                type="button"
                className="link-row"
                style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
                aria-selected={active}
                onClick={() => setSelectedId(card.id)}
              >
                <span className="dot">{hostFromUrl(card.url).slice(0, 1).toUpperCase()}</span>
                <span>
                  <span className="row-title">{card.title}</span>
                  <span className="row-sub">
                    {card.note || card.description || hostFromUrl(card.url)}
                  </span>
                </span>
                <span className="tag">{intentLabel(card.intent)}</span>
              </button>
              {active ? (
                <div className="actions">
                  {card.intent === null
                    ? INTENTS.map((intent) => (
                        <button
                          key={intent}
                          type="button"
                          className="text-btn"
                          onClick={() => patchCard(card.id, { intent })}
                        >
                          {INTENT_LABELS[intent]}
                        </button>
                      ))
                    : null}
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => {
                      patchCard(card.id, { lastOpenedAt: Date.now() })
                      window.open(card.url, '_blank', 'noopener,noreferrer')
                    }}
                  >
                    باز کردن
                  </button>
                  <button type="button" className="text-btn" onClick={() => patchCard(card.id, { status: 'done' })}>
                    انجام شد
                  </button>
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => setQrId((current) => (current === card.id ? null : card.id))}
                  >
                    {qrId === card.id ? 'بستن QR' : 'QR لینک'}
                  </button>
                </div>
              ) : null}
              {active && qrId === card.id ? <QrCard url={card.url} title={card.title} /> : null}
            </div>
          )
        })
      )}
    </section>
  )
}
