import { useState } from 'react'
import { ClipboardCopy, Copy, Link2, Pin, PinOff, Trash2 } from 'lucide-react'
import { Glass, WidgetTitle } from '@/components/Glass'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { detectCardType } from '@/shared/detect'
import { INTENT_LABELS } from '@/shared/labels'
import {
  captureClipboardItem,
  clearClipboardItems,
  clipboardItemUrl,
  removeClipboardItem,
  toggleClipboardPin,
} from '@/shared/clipboard'
import { relativeAge, toFaDigits } from '@/shared/format'
import { createCardId } from '@/shared/storage'
import { INTENTS, type ClipboardItem, type Intent, type IntentCard } from '@/shared/types'
import { faviconForUrl, titleFromUrl } from '@/shared/urls'
import { cn } from 'cn'

const CAPTURE_HINT = 'با دکمهٔ برداشتن متن کلیپ‌بورد را می‌خوانم، یا همین‌جا بچسبان.'

async function readClipboardText(): Promise<string> {
  return withTimeout(navigator.clipboard.readText(), 1800)
}

async function writeClipboardText(text: string): Promise<void> {
  try {
    await withTimeout(navigator.clipboard.writeText(text), 1800)
  } catch {
    const field = document.createElement('textarea')
    field.value = text
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.append(field)
    field.select()
    const copied = document.execCommand('copy')
    field.remove()
    if (!copied) throw new Error('copy failed')
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('clipboard timeout')), ms)
    promise.then(
      (value) => {
        window.clearTimeout(timer)
        resolve(value)
      },
      (error: unknown) => {
        window.clearTimeout(timer)
        reject(error)
      },
    )
  })
}

export function ClipboardWidget({
  items,
  cards,
  onChange,
  onSaveLink,
}: {
  items: ClipboardItem[]
  cards: IntentCard[]
  onChange: (items: ClipboardItem[]) => void
  onSaveLink: (card: IntentCard) => Promise<boolean>
}) {
  const [draft, setDraft] = useState('')
  const [status, setStatus] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [intent, setIntent] = useState<Intent | null>(null)
  const unpinnedCount = items.filter((item) => !item.pinned).length

  function capture(text: string) {
    const next = captureClipboardItem(items, text)
    if (next === items) {
      setStatus('متنی برای ثبت پیدا نشد.')
      return
    }
    onChange(next)
    setDraft('')
    setStatus('متن ثبت شد.')
  }

  async function captureFromClipboard() {
    try {
      const text = await readClipboardText()
      capture(text)
    } catch {
      setStatus('خواندن کلیپ‌بورد ممکن نشد. متن را در کادر پایین بچسبان.')
    }
  }

  async function copyAgain(item: ClipboardItem) {
    try {
      await writeClipboardText(item.text)
      setCopiedId(item.id)
      window.setTimeout(() => setCopiedId((current) => (current === item.id ? null : current)), 1400)
    } catch {
      setStatus('کپی دوباره ممکن نشد.')
    }
  }

  async function saveAsLink(url: string) {
    if (cards.some((card) => card.url === url && card.status === 'inbox')) {
      setStatus('این لینک از قبل در فهرست هست.')
      setSavingId(null)
      return
    }
    const card: IntentCard = {
      id: createCardId(),
      url,
      title: titleFromUrl(url),
      favicon: faviconForUrl(url),
      type: detectCardType(url),
      intent,
      note: '',
      excerpt: '',
      description: '',
      source: 'manual',
      createdAt: Date.now(),
      lastOpenedAt: null,
      status: 'inbox',
    }
    const saved = await onSaveLink(card)
    if (!saved) {
      setStatus('ذخیره لینک انجام نشد.')
      return
    }
    setSavingId(null)
    setIntent(null)
    setStatus('لینک با نیت ذخیره شد.')
  }

  return (
    <Glass className="desk-rail-widget clipboard-widget" aria-labelledby="clipboard-heading">
      <WidgetTitle
        eyebrow="کلیپ‌بورد"
        title="متن‌های اخیر"
        titleId="clipboard-heading"
        action={
          items.length > 0 ? (
            <Button
              type="button"
              size="sm"
              className="rounded-full bg-white/12 text-white hover:bg-white/20"
              disabled={unpinnedCount === 0}
              onClick={() => {
                onChange(clearClipboardItems(items))
                setStatus(unpinnedCount ? 'فهرست پاک شد.' : null)
              }}
            >
              پاک کردن
            </Button>
          ) : null
        }
      />
      <p className="clipboard-hint">{CAPTURE_HINT}</p>
      <div className="clipboard-capture">
        <Button
          type="button"
          size="sm"
          className="rounded-full bg-white/12 text-white hover:bg-white/20"
          onClick={() => void captureFromClipboard()}
        >
          <ClipboardCopy />
          برداشتن
        </Button>
        <label className="sr-only" htmlFor="clipboard-paste">
          چسباندن متن
        </label>
        <Textarea
          id="clipboard-paste"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onPaste={(event) => {
            const text = event.clipboardData.getData('text')
            if (!text.trim()) return
            event.preventDefault()
            capture(text)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
              event.preventDefault()
              capture(draft)
            }
          }}
          placeholder="متن را اینجا بچسبان"
          className="clipboard-paste min-h-16 rounded-2xl border-white/10 bg-white/8 text-white placeholder:text-white/55"
        />
        <Button
          type="button"
          size="sm"
          className="rounded-full bg-white/12 text-white hover:bg-white/20"
          disabled={!draft.trim()}
          onClick={() => capture(draft)}
        >
          ثبت متن
        </Button>
      </div>
      {status ? (
        <p role="status" className="clipboard-status">
          {status}
        </p>
      ) : null}
      {items.length === 0 ? (
        <div className="clipboard-empty">
          <ClipboardCopy className="mx-auto mb-2 size-6 text-white/35" />
          <p className="text-sm text-white/75">هنوز متنی برنداشته‌ای.</p>
          <p className="mt-1 text-xs leading-6 text-white/50">
            بعد از کپی کردن، برداشتن را بزن یا متن را اینجا بچسبان.
          </p>
        </div>
      ) : (
        <ul className="clipboard-list">
          {items.map((item) => {
            const url = clipboardItemUrl(item.text)
            const alreadySaved = Boolean(url && cards.some((card) => card.url === url && card.status === 'inbox'))
            return (
            <li key={item.id} className={cn('clipboard-item', item.pinned && 'is-pinned')}>
              <p className="clipboard-item-text">{item.text}</p>
              <div className="clipboard-item-meta">
                <span>
                  {item.pinned ? 'سنجاق‌شده · ' : ''}
                  {relativeAge(item.createdAt)}
                </span>
                <div className="clipboard-item-actions">
                  <button
                    type="button"
                    className="icon-hit"
                    onClick={() => void copyAgain(item)}
                    aria-label="کپی دوباره"
                  >
                    <Copy className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    className="icon-hit"
                    onClick={() => onChange(toggleClipboardPin(items, item.id))}
                    aria-label={item.pinned ? 'برداشتن سنجاق' : 'سنجاق کردن'}
                    aria-pressed={item.pinned}
                  >
                    {item.pinned ? <PinOff className="size-3.5" /> : <Pin className="size-3.5" />}
                  </button>
                  <button
                    type="button"
                    className="icon-hit"
                    onClick={() => onChange(removeClipboardItem(items, item.id))}
                    aria-label="حذف این متن"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
              {copiedId === item.id ? <p className="clipboard-copied">کپی شد</p> : null}
              {url ? (
                <div className="clipboard-link-offer">
                  {alreadySaved ? (
                    <p>این آدرس از قبل ذخیره شده.</p>
                  ) : savingId === item.id ? (
                    <>
                      <p>این متن یک لینک است. با چه نیتی نگهش داری؟</p>
                      <div className="clipboard-intent-row" role="group" aria-label="نیت ذخیره لینک">
                        {INTENTS.map((value) => (
                          <button
                            key={value}
                            type="button"
                            className="intent-chip"
                            aria-pressed={intent === value}
                            onClick={() => setIntent((current) => (current === value ? null : value))}
                          >
                            {INTENT_LABELS[value]}
                          </button>
                        ))}
                      </div>
                      <div className="clipboard-link-actions">
                        <Button
                          type="button"
                          size="sm"
                          className="rounded-full accent-fill hover:brightness-105"
                          onClick={() => void saveAsLink(url)}
                        >
                          ذخیره لینک
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          className="rounded-full bg-white/12 text-white hover:bg-white/20"
                          onClick={() => {
                            setSavingId(null)
                            setIntent(null)
                          }}
                        >
                          بی‌خیال
                        </Button>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="clipboard-save-link"
                      onClick={() => {
                        setSavingId(item.id)
                        setIntent(null)
                      }}
                    >
                      <Link2 className="size-3.5" />
                      ذخیره به‌عنوان لینک
                    </button>
                  )}
                </div>
              ) : null}
            </li>
            )
          })}
        </ul>
      )}
      {items.length > 0 ? (
        <p className="clipboard-count">{toFaDigits(items.length)} مورد در فهرست</p>
      ) : null}
    </Glass>
  )
}
