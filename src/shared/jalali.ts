import { pad2, toFaDigits } from '@/shared/format'

const MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
]

const WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']

export type JalaliDate = {
  year: number
  month: number
  day: number
}

function div(a: number, b: number): number {
  return Math.trunc(a / b)
}

export function toJalali(date: Date): JalaliDate {
  const gy = date.getFullYear()
  const gm = date.getMonth() + 1
  const gd = date.getDate()
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]
  let gy2 = gm > 2 ? gy + 1 : gy
  let days =
    355666 +
    365 * gy +
    div(gy2 + 3, 4) -
    div(gy2 + 99, 100) +
    div(gy2 + 399, 400) +
    gd +
    gdm[gm - 1]
  let jy = -1595 + 33 * div(days, 12053)
  days %= 12053
  jy += 4 * div(days, 1461)
  days %= 1461
  if (days > 365) {
    jy += div(days - 1, 365)
    days = (days - 1) % 365
  }
  const jm = days < 186 ? 1 + div(days, 31) : 7 + div(days - 186, 30)
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30)
  return { year: jy, month: jm, day: jd }
}

export function jalaliMonthLength(year: number, month: number): number {
  if (month <= 6) return 31
  if (month <= 11) return 30
  return isJalaliLeap(year) ? 30 : 29
}

function isJalaliLeap(year: number): boolean {
  const breaks = [
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192,
    2262, 2324, 2394, 2456, 3178,
  ]
  let jp = breaks[0]
  let jump = 0
  for (let i = 1; i < breaks.length; i += 1) {
    const jm = breaks[i]
    jump = jm - jp
    if (year < jm) break
    jp = jm
  }
  let n = year - jp
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33
  let leap = ((((n + 1) % 33) - 1) % 4) === 0
  if (n === -1) leap = true
  return leap
}

export function jalaliMonthName(month: number): string {
  return MONTHS[month - 1] ?? ''
}

export function weekdayLabels(): string[] {
  return WEEKDAYS
}

export function formatJalaliLong(date: Date): string {
  const jalali = toJalali(date)
  const weekday = new Intl.DateTimeFormat('fa-IR', { weekday: 'long' }).format(date)
  return `${weekday} ${toFaDigits(jalali.day)} ${jalaliMonthName(jalali.month)} ${toFaDigits(jalali.year)}`
}

export function jalaliMonthGrid(date: Date): Array<number | null> {
  const jalali = toJalali(date)
  const first = jalaliToDate(jalali.year, jalali.month, 1)
  const start = (first.getDay() + 1) % 7
  const length = jalaliMonthLength(jalali.year, jalali.month)
  const cells: Array<number | null> = Array.from({ length: start }, () => null)
  for (let day = 1; day <= length; day += 1) cells.push(day)
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export function jalaliToDate(year: number, month: number, day: number): Date {
  const gregorian = jalaliToGregorian(year, month, day)
  return new Date(gregorian.year, gregorian.month - 1, gregorian.day)
}

export function jalaliKey(date: JalaliDate): string {
  return `${date.year}-${pad2(date.month)}-${pad2(date.day)}`
}

export function parseJalaliKey(value: string): JalaliDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1 || day > jalaliMonthLength(year, month)) return null
  return { year, month, day }
}

export function formatJalaliDayKey(value: string): string {
  const date = parseJalaliKey(value)
  if (!date) return value
  return `${toFaDigits(date.day)} ${jalaliMonthName(date.month)}`
}

function jalaliToGregorian(jy: number, jm: number, jd: number): {
  year: number
  month: number
  day: number
} {
  let gy: number
  if (jy > 979) {
    gy = 1600
    jy -= 979
  } else {
    gy = 621
  }
  let days =
    365 * jy +
    div(jy, 33) * 8 +
    div((jy % 33) + 3, 4) +
    78 +
    jd +
    (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186)
  gy += 400 * div(days, 146097)
  days %= 146097
  if (days > 36524) {
    gy += 100 * div(--days, 36524)
    days %= 36524
    if (days >= 365) days += 1
  }
  gy += 4 * div(days, 1461)
  days %= 1461
  if (days > 365) {
    gy += div(days - 1, 365)
    days = (days - 1) % 365
  }
  let gd = days + 1
  const leap = (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0
  const months = [0, 31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  let gm = 1
  for (; gm <= 12 && gd > months[gm]; gm += 1) gd -= months[gm]
  return { year: gy, month: gm, day: gd }
}
