import { useEffect, useState } from 'react'
import { Copy, Eye, EyeOff, KeyRound, Plus, X } from 'lucide-react'
import { Glass, WidgetTitle } from '@/components/Glass'
import { Button } from '@/components/ui/button'
import { toFaDigits } from '@/shared/format'
import { accountFromInput, generateTotp, secondsRemaining } from '@/shared/totp'
import type { TotpAccount } from '@/shared/types'
import { cn } from 'cn'

export function TotpPanel({
  accounts,
  hidden,
  onHidden,
  onChange,
}: {
  accounts: TotpAccount[]
  hidden: boolean
  onHidden: (hidden: boolean) => void
  onChange: (accounts: TotpAccount[]) => void
}) {
  return (
    <Glass className="desk-rail-widget">
      <WidgetTitle
        eyebrow="امنیت"
        title="کدهای ۲FA"
        action={
          <div className="flex gap-1">
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              className="rounded-full text-white/70 hover:bg-white/10 hover:text-white"
              onClick={() => onHidden(!hidden)}
              aria-label={hidden ? 'نمایش کدها' : 'پنهان کردن کدها'}
            >
              {hidden ? <Eye /> : <EyeOff />}
            </Button>
          </div>
        }
      />
      <TotpWidget accounts={accounts} hidden={hidden} onHidden={onHidden} onChange={onChange} />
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
  onChange: (accounts: TotpAccount[]) => void
}) {
  const [now, setNow] = useState(() => Date.now())
  const [codes, setCodes] = useState<Record<string, string>>({})
  const [adding, setAdding] = useState(false)
  const [issuer, setIssuer] = useState('')
  const [account, setAccount] = useState('')
  const [secret, setSecret] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const bucket = Math.floor(now / 1000 / 30)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    let active = true
    Promise.all(
      accounts.map(async (item) => {
        try {
          const code = await generateTotp(item.secret, {
            digits: item.digits,
            period: item.period,
            timestamp: now,
          })
          return [item.id, code] as const
        } catch {
          return [item.id, '------'] as const
        }
      }),
    ).then((entries) => {
      if (active) setCodes(Object.fromEntries(entries))
    })
    return () => {
      active = false
    }
  }, [accounts, bucket, now])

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
          onClick={() => onHidden(!hidden)}
        >
          {hidden ? 'نمایش کدها' : 'پنهان‌سازی'}
        </button>
      </div>

      {adding ? (
        <div className="mb-4 space-y-2 rounded-2xl border border-white/10 bg-black/15 p-3">
          <input
            className="field"
            value={issuer}
            onChange={(event) => setIssuer(event.target.value)}
            placeholder="نام سرویس"
          />
          <input
            className="field"
            value={account}
            onChange={(event) => setAccount(event.target.value)}
            placeholder="ایمیل یا نام کاربری"
          />
          <input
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
            onClick={() => {
              try {
                onChange([...accounts, accountFromInput(secret, issuer, account)])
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
          <p className="text-sm text-white/75">هنوز حسابی اضافه نکرده‌ای</p>
          <p className="mt-1 text-xs text-white/50">کلید ۲FA فقط روی همین مرورگر می‌ماند.</p>
        </div>
      ) : null}

      <div className="space-y-1">
        {accounts.map((item) => {
          const code = codes[item.id] ?? '······'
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
              </div>
              <button
                type="button"
                className="shrink-0 text-left"
                disabled={hidden || invalid}
                onClick={async () => {
                  if (hidden || invalid) return
                  await navigator.clipboard.writeText(code.replace(/\s/g, ''))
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