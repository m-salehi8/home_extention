import { Search, Mail, CodeXml, Play, MessagesSquare, CalendarDays } from 'lucide-react'

import { useState } from 'react'
import { hostFromUrl } from '@/shared/format'
import { faviconForUrl } from '@/shared/urls'

export function Favicon({ url, size = 28 }: { url: string; size?: number }) {
  const [failed, setFailed] = useState(false)
  const letter = hostFromUrl(url).slice(0, 1).toUpperCase() || '•'
  const image = faviconForUrl(url)
  const hue = [...hostFromUrl(url)].reduce((sum, c) => sum + c.charCodeAt(0) * 7, 0) % 360

  const shortcuts = {
    'google.com': [Search, '#8abaff'],
    'mail.google.com': [Mail, '#ff9a85'],
    'github.com': [CodeXml, '#d5c7ff'],
    'youtube.com': [Play, '#ff7f86'],
    'chatgpt.com': [MessagesSquare, '#73e0ba'],
    'calendar.google.com': [CalendarDays, '#ffd58f'],
  } as const
  const domain = hostFromUrl(url)
  if (Object.hasOwn(shortcuts, domain)) {
    const [Icon, color] = shortcuts[domain as keyof typeof shortcuts]
    return (
      <span
        className="inline-grid shrink-0 place-items-center rounded-xl"
        style={{ width: size, height: size, color, background: color + '1c' }}
      >
        <Icon size={size * 0.58} />
      </span>
    )
  }
  if (!image || failed) {
    return (
      <span
        className="inline-flex items-center justify-center rounded-xl bg-white/12 text-xs font-semibold text-white"
        style={{
          width: size,
          height: size,
          background: `hsl(${hue} 55% 57% / 22%)`,
          color: `hsl(${hue} 85% 82%)`,
        }}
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
