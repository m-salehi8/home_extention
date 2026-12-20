import { Favicon } from '@/components/Favicon'
import { intentLabel } from '@/shared/labels'
import { hostFromUrl, relativeAge } from '@/shared/format'
import type { IntentCard } from '@/shared/types'
import { cn } from 'cn'

export function IntentListRow({
  card,
  selected,
  onSelect,
}: {
  card: IntentCard
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      className={cn('intent-row', selected && 'intent-row-active')}
      aria-selected={selected}
      onClick={onSelect}
    >
      <Favicon url={card.url} src={card.favicon} size={28} />
      <span className="intent-row-body">
        <span className="intent-row-title">{card.title}</span>
        <span className="intent-row-sub" dir="ltr">
          {card.note || hostFromUrl(card.url)}
        </span>
      </span>
      <span className="intent-row-meta">
        <span className="intent-row-intent">{intentLabel(card.intent)}</span>
        <span className="intent-row-age">{relativeAge(card.createdAt)}</span>
      </span>
    </button>
  )
}