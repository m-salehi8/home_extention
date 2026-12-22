import { useEffect, useRef, useState } from 'react'
import { ArrowDown, RefreshCw, X, Gauge, MemoryStick, ArrowUpLeft } from 'lucide-react'
import { Glass } from '@/components/Glass'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { isExtensionRuntime } from '@/shared/storage'
import { measureDownload, measureTabs, pageAccess, type MemoryRow, type Speed } from '@/shared/meters'
import { toFaDigits } from '@/shared/format'

function Mascot({ cat = false }: { cat?: boolean }) {
  return (
    <svg className="meter-friend" viewBox="0 0 80 68" aria-hidden="true">
      <ellipse cx="39" cy="61" rx="25" ry="4" fill="#030923" opacity=".25" />
      {cat ? (
        <>
          <path
            d="M14 32 16 9Q17 5 22 9L34 18Q40 16 46 18L58 9Q63 6 64 10L66 32Q73 60 40 60T14 32"
            fill="#c7b4ff"
          />
          <path d="M20 15 20 26 28 21M60 15 60 26 52 21" fill="#f58fb1" />
          <path d="M28 20l4 6m8-6v6m12-6-4 6" stroke="#8877cf" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M18 41H6m12 4L8 48m54-7h12m-12 4 10 3"
            stroke="#c6aaff"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d="M17 38Q11 29 19 21Q24 15 32 18Q46 3 57 25Q70 24 70 39Q70 57 54 57H26Q7 57 11 41Z"
            fill="#90eddb"
          />
          <path d="M49 4 37 17H45L42 27 56 12H48Z" fill="#ffda86" />
          <path d="M1 32H12M4 39H14M7 46H16" stroke="#70d9d6" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      <g fill="#203050">
        <ellipse cx="30" cy="37" rx="2.5" ry="3.7" />
        <ellipse cx="50" cy="37" rx="2.5" ry="3.7" />
      </g>
      <path d="M36 42q4 6 8 0" fill="none" stroke="#203050" strokeWidth="2.4" strokeLinecap="round" />
      <g fill="#fe8bac">
        <ellipse cx="25" cy="43" rx="4" ry="2" />
        <ellipse cx="55" cy="43" rx="4" ry="2" />
      </g>
      <path fill="#ffe7a7" d="M72 11q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6" />
    </svg>
  )
}

export function SpeedWidget() {
  const [speed, setSpeed] = useState<(Speed & { at: number }) | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const active = useRef<AbortController | null>(null)
  useEffect(() => {
    let live = true
    if (isExtensionRuntime() && chrome.storage.session) {
      void chrome.storage.session.get('lastSpeed').then((data) => {
        if (live && data.lastSpeed)
          setSpeed((value) => value ?? (data.lastSpeed as Speed & { at: number }))
      })
    }
    return () => {
      live = false
      active.current?.abort()
      active.current = null
    }
  }, [])
  async function test() {
    if (active.current) {
      active.current.abort()
      return
    }
    const controller = new AbortController()
    active.current = controller
    const timer = window.setTimeout(() => controller.abort('timeout'), 20000)
    setBusy(true)
    setError('')
    try {
      const result = await measureDownload(controller.signal)
      if (!controller.signal.aborted) {
        const lastSpeed = { ...result, at: Date.now() }
        setSpeed(lastSpeed)
        if (isExtensionRuntime() && chrome.storage.session)
          void chrome.storage.session.set({ lastSpeed }).catch(() => {})
      }
    } catch {
      if (active.current)
        setError(
          controller.signal.aborted && controller.signal.reason !== 'timeout'
            ? 'تست متوقف شد.'
            : 'تست کامل نشد. دوباره امتحان کن.',
        )
    } finally {
      clearTimeout(timer)
      active.current = null
      setBusy(false)
    }
  }
  return (
    <Glass
      className={'desk-rail-widget meter speed-meter' + (busy ? ' testing' : '')}
      aria-labelledby="speed-heading"
    >
      <Mascot />
      <h2 id="speed-heading">
        <Gauge size={17} aria-hidden />
        سرعت اینترنت
      </h2>
      <div aria-live="polite" className="meter-readout">
        {busy
          ? 'دارم می‌سنجم…'
          : error ||
            (speed ? (
              <>
                <bdi dir="ltr">{speed.mbps.toFixed(1)} Mbps</bdi>
                <small>
                  ساعت{' '}
                  {new Date(speed.at).toLocaleTimeString('fa-IR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}{' '}
                  · پاسخ {toFaDigits(speed.latency)} ms
                </small>
              </>
            ) : (
              'چقدر تند می‌ری؟'
            ))}
      </div>
      <div className="meter-foot">
        <button type="button" onClick={test}>
          {busy ? <X /> : speed ? <RefreshCw /> : <ArrowDown />}
          {busy ? 'توقف' : speed ? 'دوباره' : 'تست دانلود'}
        </button>
        <small>Cloudflare · حدود ۱ تا ۵ MB</small>
      </div>
    </Glass>
  )
}

function Reading({ row, max }: { row: MemoryRow; max: number }) {
  const [gone, setGone] = useState(false)
  async function jump() {
    try {
      const tab = await chrome.tabs.update(row.id, { active: true })
      if (tab) await chrome.windows.update(tab.windowId, { focused: true })
    } catch {
      setGone(true)
    }
  }
  return (
    <button className="ram-row" title={row.label} onClick={jump} disabled={gone}>
      <span dir="auto">{row.label}</span>
      <bdi>
        {gone
          ? 'بسته شد'
          : row.bytes === undefined
            ? row.reason
            : (row.bytes / 1048576).toFixed(1) + ' MiB'}
      </bdi>
      {row.bytes !== undefined && <i style={{ width: Math.max(1, (row.bytes / max) * 100) + '%' }} />}
    </button>
  )
}

export function MemoryWidget() {
  const [rows, setRows] = useState<MemoryRow[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [allowed, setAllowed] = useState(false)
  const active = useRef<AbortController | null>(null)
  const runtime = isExtensionRuntime()
  useEffect(() => {
    if (!runtime) return
    const reset = () => {
      active.current?.abort()
      setRows(null)
      setAllowed(false)
      setBusy(false)
    }
    void chrome.permissions.contains(pageAccess).then(setAllowed)
    chrome.permissions.onRemoved.addListener(reset)
    return () => {
      active.current?.abort()
      chrome.permissions.onRemoved.removeListener(reset)
    }
  }, [runtime])
  async function scan() {
    if (busy || !runtime) return
    const control = new AbortController()
    active.current = control
    setBusy(true)
    setError('')
    try {
      if (!allowed && !(await chrome.permissions.request(pageAccess))) {
        setError('بدون اجازه نمی‌تونم تب‌ها رو بررسی کنم.')
        return
      }
      if (control.signal.aborted) return
      setAllowed(true)
      const next = await measureTabs(control.signal)
      if (!control.signal.aborted) setRows(next)
    } catch {
      setError('بررسی نشد. دسترسی سایت‌ها رو چک کن.')
    } finally {
      if (active.current === control) setBusy(false)
    }
  }
  const available = rows?.filter((r) => r.bytes !== undefined) ?? []
  const max = available[0]?.bytes || 1
  const action = (
    <button type="button" onClick={scan} disabled={busy || !runtime}>
      <RefreshCw />
      {busy ? 'در حال سنجش…' : allowed ? 'بررسی تب‌ها' : 'فعال‌سازی'}
    </button>
  )
  return (
    <Glass
      className={'desk-rail-widget meter ram-meter' + (busy ? ' testing' : '')}
      aria-labelledby="memory-heading"
    >
      <Mascot cat />
      <h2 id="memory-heading">
        <MemoryStick size={17} aria-hidden />
        حافظهٔ تب‌ها
      </h2>
      <div className="meter-readout" aria-live="polite">
        {busy
          ? 'دارم می‌گردم…'
          : !runtime
            ? 'در نسخهٔ افزونه'
            : rows
              ? available.length
                ? toFaDigits(available.length) + ' تب قابل سنجش'
                : 'تب قابل سنجش نداریم'
              : 'کدوم تب سنگین‌تره؟'}
        <small>تخمین حافظهٔ جاوااسکریپت</small>
      </div>
      {available.slice(0, 3).map((row) => (
        <Reading row={row} max={max} key={row.id} />
      ))}
      {error && <p role="alert">{error}</p>}
      <div className="meter-foot">
        {allowed ? action : (
          <button type="button" onClick={() => setOpen(true)}>
            شروع بررسی
          </button>
        )}
        <button type="button" className="meter-more" onClick={() => setOpen(true)}>
          {rows ? 'همهٔ تب‌ها' : 'راهنما'}
          <ArrowUpLeft />
        </button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="desk-settings-dialog ram-dialog max-h-[85vh] overflow-auto sm:max-w-md">
          <DialogTitle>حافظهٔ تب‌ها</DialogTitle>
          <p>
            فقط حافظهٔ جاوااسکریپت صفحه‌های وب رو تخمین می‌زنم. ممکنه چند تب حافظهٔ مشترک داشته باشن.
            برای دیدن رم کامل از منوی کروم، More tools ← Task manager رو باز کن.
          </p>
          {!runtime ? (
            <p>برای بررسی تب‌ها، شب‌تاب رو در کروم نصب کن.</p>
          ) : (
            !allowed && (
              <p>
                برای سنجش، کروم دسترسی به سایت‌ها رو می‌پرسه. فقط با کلیک خودت بررسی می‌کنم. نتیجه توی
                همین تب می‌مونه و جایی ارسال نمی‌شه.
              </p>
            )
          )}
          <div className="meter-foot">
            {action}
            {allowed && (
              <button
                type="button"
                onClick={async () => {
                  await chrome.permissions.remove(pageAccess)
                }}
                disabled={busy}
              >
                لغو دسترسی
              </button>
            )}
          </div>
          {error && <p role="alert">{error}</p>}
          {rows && (
            <div className="ram-all">
              <p>{toFaDigits(rows.length)} تب · برای رفتن به هر تب، روش بزن.</p>
              {rows.map((row) => (
                <Reading row={row} max={max} key={row.id} />
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Glass>
  )
}
