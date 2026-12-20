export const UI_THEMES = ['slidecraft', 'tide', 'dunelight', 'obsidian'] as const
export type UiThemeId = (typeof UI_THEMES)[number]

export const THEME_LABELS: Record<UiThemeId, string> = {
  slidecraft: 'اسلایدکرافت',
  tide: 'موج حکاکی',
  dunelight: 'دانه‌نور',
  obsidian: 'ابسیدین',
}

export const THEME_BLURBS: Record<UiThemeId, string> = {
  slidecraft: 'جنگل شب و طلای ارائه — الهام از Slidecraft',
  tide: 'سیاه و کرم حکاکی‌شده — الهام از Tide',
  dunelight: 'شبح بنفش و صورتی — الهام از Dunelight',
  obsidian: 'دکل شبانه آبی و شیشهٔ سرد',
}

export function isUiThemeId(value: unknown): value is UiThemeId {
  return typeof value === 'string' && (UI_THEMES as readonly string[]).includes(value)
}

export function normalizeThemeId(value: unknown): UiThemeId {
  return isUiThemeId(value) ? value : 'slidecraft'
}

/** Sets CSS variables and data-theme on the document root for new tab and popup. */
export function applyUiTheme(themeId: UiThemeId) {
  document.documentElement.dataset.theme = themeId
}

/** Mini gradient for theme picker cards */
export const THEME_SWATCH: Record<UiThemeId, string> = {
  slidecraft:
    'radial-gradient(ellipse 80% 80% at 70% 30%, #b89040, transparent), linear-gradient(145deg, #061018, #030806)',
  tide: 'linear-gradient(180deg, #1a1a1a 0%, #030303 100%)',
  dunelight:
    'radial-gradient(circle at 50% 40%, #c084fc, transparent 55%), radial-gradient(circle at 80% 80%, #f472b6, transparent), #120818',
  obsidian:
    'radial-gradient(ellipse at 50% 0%, #4a7ab8, transparent 50%), linear-gradient(180deg, #0a1420, #030508)',
}