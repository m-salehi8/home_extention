import type { DailyQuest, IntentCard } from '@/shared/types'

export function localDayKey(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function yesterdayKey(date = new Date()): string {
  const previous = new Date(date)
  previous.setDate(previous.getDate() - 1)
  return localDayKey(previous)
}

export function bumpStreak(
  streakCount: number,
  streakDay: string,
  today = localDayKey(),
): { streakCount: number; streakDay: string } {
  if (streakDay === today) return { streakCount, streakDay }
  if (streakDay === yesterdayKey()) {
    return { streakCount: streakCount + 1, streakDay: today }
  }
  return { streakCount: 1, streakDay: today }
}

export function pickDailyQuest(
  cards: IntentCard[],
  current: DailyQuest | null,
  today = localDayKey(),
): DailyQuest | null {
  const inbox = cards.filter((card) => card.status === 'inbox')
  if (inbox.length === 0) return null
  if (current?.day === today && inbox.some((card) => card.id === current.cardId)) {
    return current
  }
  const pending = inbox.find((card) => card.intent === null)
  const chosen = pending ?? inbox[0]
  return { day: today, cardId: chosen.id }
}
