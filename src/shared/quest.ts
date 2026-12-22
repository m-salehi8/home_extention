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
  // Keep the first pick stable across tabs, rotating away from yesterday's link.
  const candidates = inbox.length === 1 ? inbox : inbox.filter((card) => card.id !== current?.cardId)
  const chosen = candidates.reduce((oldest, card) =>
    (card.lastOpenedAt ?? card.createdAt) < (oldest.lastOpenedAt ?? oldest.createdAt) ? card : oldest,
  )
  return { day: today, cardId: chosen.id }
}

// Prefer neglected links, then work through the rest before repeating.
export function drawLink(
  cards: IntentCard[],
  currentId: string | undefined,
  seen: Set<string>,
  now = Date.now(),
  random = Math.random,
) {
  const pool = cards.filter((card) => card.status === 'inbox' && card.id !== currentId)
  if (!pool.length) return null
  if (currentId) seen.add(currentId)
  let fresh = pool.filter((card) => !seen.has(card.id))
  if (!fresh.length) {
    seen.clear()
    fresh = pool
  }
  const forgotten = fresh.filter((card) => now - (card.lastOpenedAt ?? card.createdAt) >= 3 * 86400000)
  const choices = forgotten.length ? forgotten : fresh
  const next = choices[Math.floor(random() * choices.length)]
  seen.add(next.id)
  return next
}
