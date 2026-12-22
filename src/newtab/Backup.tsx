import { validDesk } from '@/shared/desk'
import { useState } from 'react'
import { loadState, updateState } from '@/shared/storage'
import { derive, seal, unseal } from '@/shared/vault'
import { normalizeHttpUrl } from '@/shared/urls'
import { CARD_STATUSES, CARD_TYPES, INTENTS, type AppState } from '@/shared/types'
import {
  isPaletteId,
  normalizePaletteId,
  normalizeWallpaperPalettes,
} from '@/shared/palettes'
import { isUiThemeId } from '@/shared/themes'
import { isWallpaperId } from '@/shared/wallpapers'

function validate(value: unknown): AppState {
  const state = value as AppState
  if (
    !state ||
    (state.desk && !validDesk(state.desk)) ||
    !Array.isArray(state.cards) ||
    !Array.isArray(state.shortcuts) ||
    !Array.isArray(state.totpAccounts) ||
    state.totpAccounts.length ||
    typeof state.dailyNote !== 'string' ||
    !isUiThemeId(state.uiThemeId) ||
    !isWallpaperId(state.wallpaperId) ||
    (state.paletteId !== undefined && !isPaletteId(state.wallpaperId, state.paletteId)) ||
    !['google', 'bing', 'duckduckgo'].includes(state.searchEngine) ||
    ![...state.cards, ...state.shortcuts].every(
      (item) =>
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.url === 'string' &&
        normalizeHttpUrl(item.url) === new URL(item.url).href,
    ) ||
    !state.cards.every(
      (card) =>
        (card.starred === undefined || typeof card.starred === 'boolean') &&
        CARD_TYPES.includes(card.type) &&
        CARD_STATUSES.includes(card.status) &&
        (card.intent === null || INTENTS.includes(card.intent)) &&
        [card.note, card.description, card.excerpt].every((x) => typeof x === 'string'),
    ) ||
    (state.vault &&
      (state.vault.version !== 1 ||
        ![state.vault.iv, state.vault.salt, state.vault.data].every(
          (x) => typeof x === 'string' && x.length,
        )))
  )
    throw new Error('Invalid backup')
  const wallpaperPalettes = normalizeWallpaperPalettes(state.wallpaperPalettes)
  return {
    ...state,
    wallpaperPalettes,
    paletteId: normalizePaletteId(state.wallpaperId, state.paletteId ?? wallpaperPalettes[state.wallpaperId]),
  }
}

export function Backup() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  return (
    <details className="settings-panel space-y-3" id="settings-backup">
      <summary className="settings-summary">پشتیبان‌گیری و بازیابی</summary>
      <p className="text-xs leading-6 text-white/80">
        رمز فایل باید حداقل ۱۲ کاراکتر باشد و قابل بازیابی نیست. برای باز کردن کدهای ورود، رمز قفل قبلی
        را هم نگه دار.
      </p>
      <form
        className="space-y-3"
        onSubmit={async (event) => {
          event.preventDefault()
          const form = event.currentTarget
          const fields = new FormData(form)
          const password = String(fields.get('password'))
          const file = fields.get('file') as File
          setBusy(true)
          setMessage('')
          try {
            if (file.name) {
              if (file.size > 20_000_000) throw new Error()
              const box = JSON.parse(await file.text())
              const state = validate(await unseal(box, await derive(password, box.salt), 'backup'))
              if (
                !window.confirm(
                  'همهٔ اطلاعات فعلی، از جمله کدهای ورود، با محتوای این فایل جایگزین شوند؟',
                )
              )
                return
              await updateState(() => state)
              setMessage('اطلاعات بازیابی شد.')
            } else {
              const state = await loadState()
              if (state.totpAccounts.length) return setMessage('اول برای حساب‌های قبلی قفل بساز.')
              const box = await seal(validate(state), await derive(password), 'backup')
              const a = document.createElement('a')
              a.href = URL.createObjectURL(new Blob([JSON.stringify(box)], { type: 'application/json' }))
              a.download = 'shabtab-' + new Date().toISOString().slice(0, 10) + '.json'
              a.click()
              setTimeout(() => URL.revokeObjectURL(a.href), 10000)
              setMessage('فایل رمزگذاری‌شده آماده شد.')
            }
            form.reset()
          } catch {
            setMessage('عملیات انجام نشد. رمز، فایل و فضای مرورگر را بررسی کن.')
          } finally {
            setBusy(false)
          }
        }}
      >
        <label className="settings-field-label" htmlFor="backup-password">
          رمز فایل
        </label>
        <input
          id="backup-password"
          name="password"
          className="field"
          required
          minLength={12}
          type="password"
          placeholder="حداقل ۱۲ کاراکتر"
          autoComplete="new-password"
        />
        <label className="block text-xs text-white/80" htmlFor="backup-file">
          فقط برای بازیابی فایل انتخاب کن
          <input id="backup-file" name="file" className="mt-2 w-full" type="file" accept=".json" />
        </label>
        <button type="submit" className="intent-chip" disabled={busy}>
          ادامه
        </button>
      </form>
      <p role="status" className="text-xs">
        {message}
      </p>
    </details>
  )
}
