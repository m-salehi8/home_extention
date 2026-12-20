import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export function QrCard({ url, title }: { url: string; title: string }) {
  const [src, setSrc] = useState('')

  useEffect(() => {
    let active = true
    QRCode.toDataURL(url, {
      margin: 1,
      width: 264,
      color: { dark: '#1c160f', light: '#fffaf2' },
    })
      .then((value) => {
        if (active) setSrc(value)
      })
      .catch(() => {
        if (active) setSrc('')
      })
    return () => {
      active = false
    }
  }, [url])

  if (!src) {
    return (
      <p className="rounded-2xl bg-white/6 px-3 py-2 text-xs text-white/60 loading-dots">
        در حال ساختن QR...
      </p>
    )
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-[#f6efe2] p-3 text-[#2a2114]">
      <img src={src} alt={`QR برای ${title}`} className="size-[120px] rounded-xl bg-white" />
      <div className="min-w-0">
        <p className="text-sm font-semibold">با گوشی اسکن کن</p>
        <p className="mt-1 truncate text-xs text-[#6d6254]">{title}</p>
        <p className="mt-1 text-[11px] text-[#6d6254]">همین لینک روی گوشی باز می‌شود.</p>
      </div>
    </div>
  )
}