import { useState } from 'react'
import { hostFromUrl } from '@/shared/format'
import { faviconForUrl } from '@/shared/urls'

export function Favicon({
  url,
  src,
  size = 28,
}: {
  url: string
  src?: string
  size?: number
}) {
  const [failed, setFailed] = useState(false)
  const letter = hostFromUrl(url).slice(0, 1).toUpperCase() || '•'
  const image = src || faviconForUrl(url)

  if (!image || failed) {
    return (
      <span
        className="inline-flex items-center justify-center rounded-xl bg-white/12 text-xs font-semibold text-white"
        style={{ width: size, height: size }}
      >
        {letter}
      </span>
    )
  }

  return (
    <img
      src={image}
      alt=""
      width={size}
      height={size}
      className="rounded-xl bg-white/10 object-cover"
      onError={() => setFailed(true)}
    />
  )
}
