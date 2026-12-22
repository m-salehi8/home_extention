import { useEffect, useRef, useState } from 'react'
import { Copy, KeyRound, Plus, X } from 'lucide-react'
import { Glass, WidgetTitle } from '@/components/Glass'
import { Button } from '@/components/ui/button'
import { toFaDigits } from '@/shared/format'
import { accountFromInput, generateTotp, secondsRemaining } from '@/shared/totp'
import type { TotpAccount } from '@/shared/types'
import { cn } from 'cn'

import type { AppState } from '@/shared/types'
import { derive, seal, unseal, type Unlock } from '@/shared/vault'
import { updateState } from '@/shared/storage'

type Session = { access: Unlock; accounts: TotpAccount[]; data: string }

export function TotpPanel({ state }: { state: AppState }) {
  const [session, setSession] = useState<Session | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [hidden, setHidden] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const generation = useRef(0)
  const box = state.vault
  const active = session && session.data === box?.data ? session : null

  function lock() {
    generation.current++
    setSession(null)
    setHidden(true)
    setExpanded(false)
    setError('')
  }

  useEffect(() => {
    const hide = () => {
      if (document.hidden) lock()
    }
    const timer = window.setTimeout(lock, 120000)
    document.addEventListener('visibilitychange', hide)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [session, expanded])

  async function save(accounts: TotpAccount[], access: Unlock, attempt = generation.current) {
    const vault = await seal(accounts, access, 'accounts')
    await updateState((current) => {
      if (current.vault?.data !== box?.data) throw new Error('Changed in another tab')
      return { ...current, vault, totpAccounts: [], codesHidden: true }
    })
    if (!document.hidden && generation.current === attempt)
      setSession({ access, accounts, data: vault.data })
  }

  return (
    <Glass className="desk-rail-widget" aria-labelledby="codes-heading">
      <WidgetTitle
        title="کدهای ورود"
        titleId="codes-heading"
        action={
          <button
            type="button"
            className="intent-chip"
            onClick={() => (active || expanded ? lock() : setExpanded(true))}
          >
            <KeyRound size={14} /> {active ? 'قفل' : expanded ? 'بستن' : box ? 'باز کردن' : 'راه‌اندازی'}
          </button>
        }
      />
      {active ? (
        <TotpWidget
          accounts={active.accounts}
          hidden={hidden}
          onHidden={setHidden}
          onChange={async (accounts) => {
            try {
              await save(accounts, active.access)
              setError('')
              return true
            } catch {
              setError('ذخیره نشد. دوباره قفل را باز کن.')
              return false
            }
          }}
        />
      ) : (
        <>
          <p className="text-xs leading-6 text-white/70">
            {box
              ? 'با تغییر تب یا بعد از دو دقیقه قفل می‌شود.'
              : state.totpAccounts.length
                ? 'حساب‌های قبلی هنوز رمزگذاری نشده‌اند. برای انتقالشان رمز بگذار.'
                : 'برای کدهای دو‌مرحله‌ای یک رمز محلی بساز.'}
          </p>
          {expanded && (
            <form
              className="mt-2 space-y-2"
              onSubmit={async (event) => {
                event.preventDefault()
                const attempt = generation.current
                const form = new FormData(event.currentTarget)
                const password = String(form.get('password'))
                if (!box && password !== form.get('repeat')) return setError('رمزها یکسان نیستند.')
                setBusy(true)
                try {
                  const access = await derive(password, box?.salt)
                  if (box) {
                    const accounts = (await unseal(box, access, 'accounts')) as TotpAccount[]
                    if (!document.hidden && generation.current === attempt)
                      setSession({ access, accounts, data: box.data })
                  } else await save(state.totpAccounts, access, attempt)
                  setError('')
                } catch {
                  setError(box ? 'رمز درست نیست یا اطلاعات آسیب دیده.' : 'ساخت قفل انجام نشد.')
                } finally {
                  setBusy(false)
                }
              }}
            >
              <label className="sr-only" htmlFor="totp-password">
                رمز شخصی
              </label>
              <input
                id="totp-password"
                className="field"
                name="password"
                type="password"
                required
                minLength={12}
                placeholder="رمز شخصی"
                autoComplete="new-password"
              />
              {!box && (
                <>
                  <label className="sr-only" htmlFor="totp-repeat">
                    تکرار رمز
                  </label>
                  <input
                    id="totp-repeat"
                    className="field"
                    name="repeat"
                    type="password"
                    required
                    placeholder="تکرار رمز"
                    autoComplete="new-password"
                  />
                  <p className="text-xs text-amber-100">
                    حداقل ۱۲ کاراکتر. رمز قابل بازیابی نیست. کدهای بازیابی را جدا نگه دار.
                  </p>
                </>
              )}
              <button type="submit" className="btn-primary" disabled={busy}>
                {box ? 'باز کردن قفل' : 'ساخت قفل'}
              </button>
            </form>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="text-xs text-amber-100">
          {error}
        </p>
      )}
    </Glass>
  )
}

export function TotpWidget({
  accounts,
  hidden,
  onHidden,
  onChange,
}: {
  accounts: TotpAccount[]
  hidden: boolean
  onHidden: (hidden: boolean) => void
  onChange: (accounts: TotpAccount[]) => Promise<boolean>
}) {
  const [now, setNow] = useState(() => Date.now())
  const [codes, setCodes] = useState<Record<string, { code: string; expires: number }>>({})
  const [adding, setAdding] = useState(false)
  const [issuer, setIssuer] = useState('')
  const [account, setAccount] = useState('')
  const [secret, setSecret] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    if (hidden || !accounts.length) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [hidden, accounts])

  useEffect(() => {
    if (hidden || !accounts.length) return
    let active = true
    const timers: number[] = []
    // Different accounts may roll over at different intervals.
    async function refresh(item: TotpAccount, index: number) {
      const timestamp = Date.now()
      const period = item.period * 1000
      const expires = (Math.floor(timestamp / period) + 1) * period
      const code = await generateTotp(item.secret, {
        digits: item.digits,
        period: item.period,
        timestamp,
      }).catch(() => '------')
      if (!active) return
      setCodes((previous) => ({ ...previous, [item.id]: { code, expires } }))
      timers[index] = window.setTimeout(
        () => void refresh(item, index),
        Math.max(1, expires - Date.now()),
      )
    }
    accounts.forEach((item, index) => void refresh(item, index))
    return () => {
      active = false
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [accounts, hidden])

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          className="rounded-full bg-white/10 text-white hover:bg-white/16"
          onClick={() => setAdding((value) => !value)}
        >
          {adding ? <X /> : <Plus />}
          {adding ? 'بستن' : 'افزودن حساب'}
        </Button>
        <button
          type="button"
          className="text-xs text-white/55 hover:text-white"
          onClick={() => {
            setNow(Date.now())
            onHidden(!hidden)
          }}
        >
          {hidden ? 'نمایش کدها' : 'پنهان‌سازی'}
        </button>
      </div>

      {adding ? (
        <div className="mb-4 space-y-2 rounded-2xl border border-white/10 bg-black/15 p-3">
          <label className="sr-only" htmlFor="totp-issuer">
            نام سرویس
          </label>
          <input
            id="totp-issuer"
            className="field"
            value={issuer}
            onChange={(event) => setIssuer(event.target.value)}
            placeholder="نام سرویس"
          />
          <label className="sr-only" htmlFor="totp-account">
            ایمیل یا نام کاربری
          </label>
          <input
            id="totp-account"
            className="field"
            value={account}
            onChange={(event) => setAccount(event.target.value)}
            placeholder="ایمیل یا نام کاربری"
          />
          <label className="sr-only" htmlFor="totp-secret">
            کلید مخفی
          </label>
          <input
            id="totp-secret"
            className="field"
            value={secret}
            onChange={(event) => setSecret(event.target.value)}
            placeholder="کلید مخفی یا otpauth://..."
            dir="ltr"
            type="password"
          />
          {error ? <p className="text-xs text-amber-200">{error}</p> : null}
          <button
            type="button"
            className="btn-primary !mt-2"
            onClick={async () => {
              try {
                if (!(await onChange([...accounts, accountFromInput(secret, issuer, account)]))) return
                setIssuer('')
                setAccount('')
                setSecret('')
                setError(null)
                setAdding(false)
              } catch {
                setError('کلید معتبر نیست.')
              }
            }}
          >
            ذخیره حساب
          </button>
        </div>
      ) : null}

      {accounts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 px-4 py-6 text-center">
          <KeyRound className="mx-auto mb-2 size-6 text-white/35" />
          <p className="text-sm text-white/75">هنوز حسابی اضافه نکردی</p>
          <p className="mt-1 text-xs text-white/50">کلید ۲FA فقط روی همین مرورگر می‌ماند.</p>
        </div>
      ) : null}

      {copiedId === 'failed' && (
        <p role="alert" className="text-xs text-amber-200">
          دسترسی به کلیپ‌بورد ممکن نشد.
        </p>
      )}
      <div className="space-y-1">
        {accounts.map((item) => {
          const entry = codes[item.id]
          const code = entry && entry.expires > now ? entry.code : '······'
          const invalid = code.includes('-') || code.includes('·')
          return (
            <div
              key={item.id}
              className={cn(
                'flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 transition',
                'hover:bg-white/6',
              )}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{item.issuer}</p>
                <p className="truncate text-xs text-white/55">{item.account}</p>
                <button
                  className="text-xs text-white/60"
                  onClick={() => {
                    const name = window.prompt('نام سرویس', item.issuer)?.trim()
                    if (!name) return
                    const label = window.prompt('نام حساب', item.account)?.trim()
                    if (label)
                      void onChange(
                        accounts.map((a) =>
                          a.id === item.id ? { ...a, issuer: name, account: label } : a,
                        ),
                      )
                  }}
                >
                  ویرایش
                </button>
                <button
                  className="mx-2 text-xs text-red-200"
                  onClick={() => {
                    if (window.confirm('کد بازیابی داری؟ حذف این حساب برگشت‌پذیر نیست.'))
                      void onChange(accounts.filter((a) => a.id !== item.id))
                  }}
                >
                  حذف
                </button>
              </div>
              <button
                type="button"
                className="shrink-0 text-left"
                disabled={hidden || invalid}
                onClick={async () => {
                  if (hidden || invalid || !entry || Date.now() >= entry.expires) return
                  try {
                    await navigator.clipboard.writeText(code)
                  } catch {
                    setCopiedId('failed')
                    window.setTimeout(() => setCopiedId(null), 1400)
                    return
                  }
                  setCopiedId(item.id)
                  window.setTimeout(() => setCopiedId(null), 1400)
                }}
              >
                <span className="accent-text block font-mono text-base font-bold tracking-[0.14em]">
                  {hidden ? '••• •••' : code}
                </span>
                <span className="mt-0.5 flex items-center justify-end gap-1 text-[11px] text-white/45">
                  {copiedId === item.id ? (
                    'کپی شد'
                  ) : (
                    <>
                      <Copy className="size-3" />
                      {toFaDigits(secondsRemaining(item.period, now))} ثانیه
                    </>
                  )}
                </span>
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
