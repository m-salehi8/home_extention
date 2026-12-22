import { parseJalaliKey } from '@/shared/jalali'
import type { DeskTask } from '@/shared/types'

export const TASK_TITLE_LIMIT = 160
export const TASK_LIMIT = 80

export function createTaskId(): string {
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function normalizeTaskTitle(title: string): string {
  return title.split('\0').join('').replace(/\s+/g, ' ').trim().slice(0, TASK_TITLE_LIMIT)
}

export function normalizeDueDay(value: unknown): string | null {
  if (typeof value !== 'string') return null
  return parseJalaliKey(value) ? value : null
}

export function normalizeTasks(value: unknown): DeskTask[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const tasks: DeskTask[] = []
  for (const raw of value) {
    if (!raw || typeof raw !== 'object') continue
    const item = raw as Partial<DeskTask>
    if (typeof item.id !== 'string' || typeof item.title !== 'string' || seen.has(item.id)) continue
    const title = normalizeTaskTitle(item.title)
    if (!title) continue
    seen.add(item.id)
    tasks.push({
      id: item.id,
      title,
      done: Boolean(item.done),
      createdAt: Number(item.createdAt) || Date.now(),
      dueDay: normalizeDueDay(item.dueDay),
    })
  }
  return sortTasks(tasks).slice(0, TASK_LIMIT)
}

export function sortTasks(tasks: DeskTask[]): DeskTask[] {
  return tasks.slice().sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    if (a.dueDay && b.dueDay && a.dueDay !== b.dueDay) return a.dueDay.localeCompare(b.dueDay)
    if (Boolean(a.dueDay) !== Boolean(b.dueDay)) return a.dueDay ? -1 : 1
    return b.createdAt - a.createdAt
  })
}

export function addTask(
  tasks: DeskTask[],
  title: string,
  dueDay: string | null = null,
  now = Date.now(),
): DeskTask[] {
  const normalized = normalizeTaskTitle(title)
  if (!normalized) return tasks
  return sortTasks([
    {
      id: createTaskId(),
      title: normalized,
      done: false,
      createdAt: now,
      dueDay: normalizeDueDay(dueDay),
    },
    ...tasks,
  ]).slice(0, TASK_LIMIT)
}

export function toggleTask(tasks: DeskTask[], id: string): DeskTask[] {
  return sortTasks(tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)))
}

export function removeTask(tasks: DeskTask[], id: string): DeskTask[] {
  return tasks.filter((task) => task.id !== id)
}

export function openTasks(tasks: DeskTask[]): DeskTask[] {
  return tasks.filter((task) => !task.done)
}

export function doneTasks(tasks: DeskTask[]): DeskTask[] {
  return tasks.filter((task) => task.done)
}

export function tasksForDay(tasks: DeskTask[], dueDay: string): DeskTask[] {
  return tasks.filter((task) => task.dueDay === dueDay)
}
