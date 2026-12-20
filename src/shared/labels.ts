import type { CardType, Intent, SearchEngine, WallpaperId } from '@/shared/types'

export const TYPE_LABELS: Record<CardType, string> = {
  product: 'محصول',
  tool: 'ابزار',
  skill: 'اسکیل',
  repo: 'ریپو',
  other: 'دیگر',
}

export function intentLabel(intent: Intent | null): string {
  return intent ? INTENT_LABELS[intent] : 'نیت هنوز مشخص نشده'
}

export const INTENT_LABELS: Record<Intent, string> = {
  buy: 'بخرم',
  try: 'امتحان کنم',
  learn: 'یاد بگیرم',
  compare: 'مقایسه کنم',
  read: 'بعداً بخوانم',
  share: 'نشان بدهم',
}

export const INTENT_HINTS: Record<Intent, string> = {
  buy: 'برای خرید یا تصمیم قیمت',
  try: 'برای امتحان کردن در عمل',
  learn: 'برای یادگیری یا تمرین',
  compare: 'برای مقایسه با گزینه‌های دیگر',
  read: 'برای خواندن وقتی وقت داشتی',
  share: 'برای نشان دادن به کسی',
}

export const SEARCH_LABELS: Record<SearchEngine, string> = {
  google: 'گوگل',
  bing: 'بینگ',
  duckduckgo: 'داک‌داک‌گو',
}

export const WALLPAPER_LABELS: Record<WallpaperId, string> = {
  ridge: 'خط‌الرأس شب',
  dusk: 'غروب کویر',
  aurora: 'شفق قطبی',
}

export const SEARCH_URLS: Record<SearchEngine, string> = {
  google: 'https://www.google.com/search?q=',
  bing: 'https://www.bing.com/search?q=',
  duckduckgo: 'https://duckduckgo.com/?q=',
}
