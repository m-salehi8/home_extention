import { Ellipsis, Star } from 'lucide-react'
import { Favicon } from '@/components/Favicon'
import { hostFromUrl } from '@/shared/format'
import type { IntentCard } from '@/shared/types'

export function IntentListRow({
  card,
  onSelect,
  onStar,
  onVisit,
}: {
  card: IntentCard
  onSelect: () => void
  onStar: () => void
  onVisit: () => void
}) {
  return (
    <div className="intent-row compact-row" role="listitem">
      <a
        href={card.url}
        target="_blank"
        rel="noopener noreferrer"
        title={card.url}
        onClick={onVisit}
        onAuxClick={(e) => {
          if (e.button === 1) onVisit()
        }}
      >
        <Favicon url={card.url} size={23} />
        <bdi className="row-name">{card.title}</bdi>
        <span dir="ltr" className="row-domain">
          {hostFromUrl(card.url)}
        </span>
      </a>
      <button
        type="button"
        className="star-action"
        aria-pressed={!!card.starred}
        aria-label={'ستاره برای ' + card.title}
        title={card.starred ? 'برداشتن ستاره' : 'ستاره‌دار کردن'}
        onClick={onStar}
      >
        <Star size={16} fill={card.starred ? 'currentColor' : 'none'} />
      </button>
      <button
        className="row-more"
        aria-label={'جزئیات ' + card.title}
        title="جزئیات و ویرایش"
        aria-haspopup="dialog"
        onClick={onSelect}
      >
        <Ellipsis size={18} />
      </button>
    </div>
  )
}
