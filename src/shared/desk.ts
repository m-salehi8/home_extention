export const widgets = {
  speed: 'سرعت اینترنت',
  memory: 'حافظهٔ تب‌ها',
  shortcuts: 'دم‌دست',
  calendar: 'تقویم',
  remember: 'یادته؟',
  note: 'یادداشت',
  codes: 'کدهای ورود',
  quest: 'فال لینک',
}
export type Widget = keyof typeof widgets
export type Desk = { version?: 2; name: string; right: Widget[]; left: Widget[] }
export const defaultDesk: Desk = {
  version: 2,
  name: '',
  right: ['shortcuts', 'memory', 'calendar', 'remember'],
  left: ['speed', 'quest', 'note', 'codes'],
}

export function validDesk(desk: Desk) {
  if (typeof desk.name !== 'string' || !Array.isArray(desk.right) || !Array.isArray(desk.left))
    return false
  const all = [...desk.left, ...desk.right]
  return new Set(all).size === all.length && all.every((id) => Object.hasOwn(widgets, id))
}

// Preserve the order of existing custom panels on first upgrade.
export function upgradeDesk(desk: Desk = defaultDesk): Desk {
  if (desk.version === 2) return desk
  const visible = new Set([...desk.left, ...desk.right])
  return {
    ...desk,
    version: 2,
    left: visible.has('speed') ? desk.left : ['speed', ...desk.left],
    right: visible.has('memory') ? desk.right : ['memory', ...desk.right],
  }
}

export function visibleWidgets(desk?: Desk): Widget[] {
  const next = upgradeDesk(desk)
  return [...next.right, ...next.left]
}

export function sectionId(id: 'search' | 'links' | Widget) {
  return `section-${id}`
}
