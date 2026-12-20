const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']

export function toFaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => FA_DIGITS[Number(digit)] ?? digit)
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

export function greetingForHour(hour: number): string {
  if (hour < 5) return 'شب بخیر'
  if (hour < 12) return 'صبح بخیر'
  if (hour < 17) return 'ظهر بخیر'
  if (hour < 21) return 'عصر بخیر'
  return 'شب بخیر'
}

export function daysBetween(from: number, to: number): number {
  return Math.max(0, Math.floor((to - from) / 86_400_000))
}

export function relativeAge(timestamp: number, now = Date.now()): string {
  const days = daysBetween(timestamp, now)
  if (days <= 0) return 'امروز'
  if (days === 1) return 'دیروز'
  return `${toFaDigits(days)} روز پیش`
}

export function hostFromUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}
