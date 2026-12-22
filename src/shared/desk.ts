export const widgets = {
  speed: 'سرعت اینترنت',
  memory: 'حافظهٔ تب‌ها',
  shortcuts: 'دم‌دست',
  calendar: 'تقویم',
  remember: 'یادته؟',
  tasks: 'کارهای امروز',
  note: 'یادداشت',
  codes: 'کدهای ورود',
  quest: 'فال لینک',
  clipboard: 'کلیپ‌بورد',
}
export type Widget = keyof typeof widgets
export type Desk = { version?: 2 | 3 | 4; name: string; right: Widget[]; left: Widget[] }
export const defaultDesk: Desk = {
  version: 4,
  name: '',
  right: ['shortcuts', 'memory', 'calendar', 'remember'],
  left: ['speed', 'quest', 'tasks', 'note', 'clipboard', 'codes'],
}

export function validDesk(desk: Desk) {
  if (typeof desk.name !== 'string' || !Array.isArray(desk.right) || !Array.isArray(desk.left))
    return false
  const all = [...desk.left, ...desk.right]
  return new Set(all).size === all.length && all.every((id) => Object.hasOwn(widgets, id))
}

// Preserve the order of existing custom panels on first upgrade.
export function upgradeDesk(desk: Desk = defaultDesk): Desk {
  let next = desk
  if (next.version !== 2 && next.version !== 3 && next.version !== 4) {
    const visible = new Set([...next.left, ...next.right])
    next = {
      ...next,
      version: 2,
      left: visible.has('speed') ? next.left : ['speed', ...next.left],
      right: visible.has('memory') ? next.right : ['memory', ...next.right],
    }
  }
  if (next.version !== 3 && next.version !== 4) {
    const visible = new Set([...next.left, ...next.right])
    next = {
      ...next,
      version: 3,
      left: visible.has('clipboard') ? next.left : [...next.left, 'clipboard'],
    }
  }
  if (next.version !== 4) {
    next = { ...insertTasksWidget(next), version: 4 }
  }
  return next
}

function insertTasksWidget(desk: Desk): Desk {
  if (desk.left.includes('tasks') || desk.right.includes('tasks')) return desk
  const left = desk.left.slice()
  const right = desk.right.slice()
  const noteLeft = left.indexOf('note')
  const noteRight = right.indexOf('note')
  if (noteLeft >= 0) left.splice(noteLeft, 0, 'tasks')
  else if (noteRight >= 0) right.splice(noteRight, 0, 'tasks')
  else left.push('tasks')
  return { ...desk, left, right }
}

export function visibleWidgets(desk?: Desk): Widget[] {
  const next = upgradeDesk(desk)
  return [...next.right, ...next.left]
}

export function sectionId(id: 'search' | 'links' | Widget) {
  return `section-${id}`
}
