import { useState } from 'react'
import { Star, Trash2, Undo2, Archive, Check, ExternalLink, Pencil, QrCode } from 'lucide-react'
import { QrCard } from '@/components/QrCard'
import { Favicon } from '@/components/Favicon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { hostFromUrl, relativeAge } from '@/shared/format'
import { INTENT_LABELS, TYPE_LABELS, intentLabel } from '@/shared/labels'
import { INTENTS, type Intent, type IntentCard } from '@/shared/types'

export function IntentCardView({
  card,
  onOpen,
  onRestore,
  onDelete,
  onStar,
  onEdit,
  onDone,
  onArchive,
  onNote,
  onIntent,
}: {
  card: IntentCard
  onOpen: () => void
  onRestore: () => void
  onDelete: () => void
  onStar: () => void
  onEdit: () => void
  onDone: () => void
  onArchive: () => void
  onNote: (note: string) => void
  onIntent: (intent: Intent) => void
}) {
  const [editing, setEditing] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)

  return (
    <article className="intent-detail card-enter">
      <div className="intent-detail-body">
        <div className="intent-detail-head">
          <Favicon url={card.url} size={40} />
          <div className="min-w-0 flex-1">
            <h3 className="intent-detail-title">{card.title}</h3>
            <p className="intent-detail-host" dir="ltr">
              {hostFromUrl(card.url)}
            </p>
          </div>
          <button
            type="button"
            className="star-action"
            aria-pressed={!!card.starred}
            aria-label={card.starred ? 'برداشتن ستاره' : 'ستاره‌دار کردن'}
            title={card.starred ? 'برداشتن ستاره' : 'ستاره‌دار کردن'}
            onClick={onStar}
          >
            <Star size={19} fill={card.starred ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="intent-detail-badges">
          {card.status !== 'inbox' && <Badge>{card.status === 'done' ? 'انجام شد' : 'بایگانی'}</Badge>}
          <Badge className="accent-fill">{intentLabel(card.intent)}</Badge>
          <Badge variant="secondary" className="bg-white/10 text-white">
            {TYPE_LABELS[card.type]}
          </Badge>
          <span className="intent-detail-age">{relativeAge(card.createdAt)}</span>
          {card.source === 'bookmark' ? (
            <Badge variant="secondary" className="bg-white/10 text-white">
              از بوکمارک
            </Badge>
          ) : null}
        </div>

        {card.intent === null ? (
          <div className="intent-detail-intents">
            <p className="intent-detail-label">با این لینک چی کار می‌کنی؟</p>
            <div className="intent-detail-intent-row">
              {INTENTS.map((intent) => (
                <button
                  key={intent}
                  type="button"
                  className="intent-chip"
                  onClick={() => onIntent(intent)}
                >
                  {INTENT_LABELS[intent]}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="intent-detail-note">
          {editing ? (
            <Textarea
              autoFocus
              defaultValue={card.note}
              onBlur={(event) => {
                const next = event.target.value.trim()
                if (next !== card.note) onNote(next)
                setEditing(false)
              }}
              placeholder="یادداشت این لینک"
              className="min-h-20 rounded-2xl border-white/10 bg-black/15 text-sm text-white placeholder:text-white/40"
            />
          ) : (
            <>
              <p className={card.note ? 'intent-detail-note-text' : 'intent-detail-note-empty'}>
                {card.note || 'چی توی این لینک برات جالب بود؟'}
              </p>
              <button type="button" className="intent-detail-note-edit" onClick={() => setEditing(true)}>
                <Pencil className="size-3.5" />
                {card.note ? 'ویرایش' : 'افزودن یادداشت'}
              </button>
            </>
          )}
        </div>

        {card.description ? <p className="intent-detail-excerpt">{card.description}</p> : null}
        {card.excerpt ? <p className="intent-detail-quote">«{card.excerpt}»</p> : null}

        {qrOpen ? (
          <div className="mt-3">
            <QrCard url={card.url} title={card.title} />
          </div>
        ) : null}
      </div>

      <div className="intent-detail-actions">
        <Button
          type="button"
          className="intent-detail-open accent-fill rounded-xl hover:brightness-105"
          onClick={onOpen}
        >
          <ExternalLink />
          باز کردن لینک
        </Button>
        <div className="intent-detail-toolbar" role="toolbar" aria-label="گزینه‌های لینک">
          <Button size="icon-sm" variant="ghost" title="ویرایش لینک" aria-label="ویرایش لینک" onClick={onEdit}>
            <Pencil />
          </Button>
          {card.status === 'inbox' ? (
            <>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                title="انجام شد"
                aria-label="انجام شد"
                onClick={onDone}
              >
                <Check />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                title="بایگانی"
                aria-label="بایگانی"
                onClick={onArchive}
              >
                <Archive />
              </Button>
            </>
          ) : (
            <>
              <Button
                size="icon-sm"
                variant="ghost"
                title="برگرداندن به لینک‌های من"
                aria-label="برگرداندن به لینک‌های من"
                onClick={onRestore}
              >
                <Undo2 />
              </Button>
              <Button
                size="icon-sm"
                variant="ghost"
                title="حذف لینک"
                aria-label="حذف لینک"
                onClick={onDelete}
              >
                <Trash2 />
              </Button>
            </>
          )}
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            title={qrOpen ? 'بستن QR' : 'QR لینک'}
            aria-label={qrOpen ? 'بستن QR' : 'QR لینک'}
            aria-pressed={qrOpen}
            onClick={() => setQrOpen((value) => !value)}
          >
            <QrCode />
          </Button>
        </div>
      </div>
    </article>
  )
}
