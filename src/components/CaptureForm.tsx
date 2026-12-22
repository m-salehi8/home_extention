import { useId, useMemo, useState } from 'react'
import { Link2 } from 'lucide-react'
import { detectCardType } from '@/shared/detect'
import { INTENT_LABELS } from '@/shared/labels'
import { INTENTS, type CardDraft } from '@/shared/types'
import { normalizeHttpUrl, titleFromUrl } from '@/shared/urls'

const emptyDraft = (): CardDraft => ({
  url: '',
  title: '',
  excerpt: '',
  type: 'other',
  intent: null,
  note: '',
})

export function CaptureForm({
  initial,
  submitLabel = 'ذخیره',
  onSubmit,
}: {
  initial?: Partial<CardDraft>
  submitLabel?: string
  onSubmit: (draft: CardDraft) => Promise<void> | void
}) {
  const [draft, setDraft] = useState<CardDraft>({ ...emptyDraft(), ...initial })
  const [titleTouched, setTitleTouched] = useState(Boolean(initial?.title))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const normalized = useMemo(() => normalizeHttpUrl(draft.url), [draft.url])
  const open = Boolean(normalized) || Boolean(initial?.url)
  const fieldId = useId()

  function patch(partial: Partial<CardDraft>) {
    setDraft((current) => ({ ...current, ...partial }))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!normalized) {
      setError('آدرس کامل صفحه رو بنویس.')
      return
    }
    setBusy(true)
    try {
      await onSubmit({
        ...draft,
        url: normalized,
        title: draft.title.trim() || titleFromUrl(normalized),
        type: draft.type || detectCardType(normalized),
        note: draft.note.trim(),
        excerpt: draft.excerpt.trim(),
      })
      if (!initial?.url) {
        setDraft(emptyDraft())
        setTitleTouched(false)
      }
      setError(null)
    } catch (reason) {
      setError(
        reason instanceof Error && reason.message === 'stale card'
          ? 'این لینک توی یه تب دیگه تغییر کرده یا پاک شده. متنت رو کپی کن و دوباره بازش کن.'
          : 'ذخیره نشد. دوباره امتحان کن.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label className="mb-2 block text-[12px] text-white/75" htmlFor={`${fieldId}-url`}>
        آدرس صفحه
      </label>
      <div className="relative">
        <Link2 className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-white/50" />
        <input
          id={`${fieldId}-url`}
          value={draft.url}
          onChange={(event) => {
            const url = event.target.value
            const next = normalizeHttpUrl(url)
            patch({
              url,
              type: next ? detectCardType(next) : draft.type,
              title: !titleTouched ? (next ? titleFromUrl(next) : '') : draft.title,
            })
          }}
          placeholder="https://..."
          className="field !pr-10"
          dir="ltr"
          autoFocus={!initial?.url}
        />
      </div>
      {!open && error && (
        <p role="alert" className="text-amber-200">
          {error}
        </p>
      )}
      <div inert={!open} className={open ? 'composer open' : 'composer'}>
        <div className="composer-inner">
          <label className="mb-2 mt-3 block text-[12px] text-white/75" htmlFor={`${fieldId}-title`}>
            عنوان
          </label>
          <input
            id={`${fieldId}-title`}
            value={draft.title}
            onChange={(event) => {
              setTitleTouched(true)
              patch({ title: event.target.value })
            }}
            placeholder="اسم این لینک رو چی بذاریم؟"
            className="field"
          />
          <p className="mb-2 mt-3 text-[12px] text-white/75" id={`${fieldId}-intent`}>
            برای چی نگهش می‌داری؟
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-labelledby={`${fieldId}-intent`}>
            {INTENTS.map((intent) => (
              <button
                key={intent}
                type="button"
                className="intent-chip"
                aria-pressed={draft.intent === intent}
                onClick={() => patch({ intent: draft.intent === intent ? null : intent })}
              >
                {INTENT_LABELS[intent]}
              </button>
            ))}
          </div>
          <label className="mb-2 mt-3 block text-[12px] text-white/75" htmlFor={`${fieldId}-note`}>
            یادداشت کوتاه
          </label>
          <input
            id={`${fieldId}-note`}
            value={draft.note}
            onChange={(event) => patch({ note: event.target.value })}
            placeholder="مثلاً از دقیقهٔ پنج ببینم"
            className="field"
          />
          {error ? (
            <p className="mt-2 rounded-xl bg-destructive/15 px-3 py-2 text-xs text-amber-100">{error}</p>
          ) : null}
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? 'در حال ذخیره...' : submitLabel}
          </button>
        </div>
      </div>
    </form>
  )
}
