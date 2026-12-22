import type { WallpaperId } from '@/shared/wallpapers'
import { WALLPAPERS } from '@/shared/wallpapers'

export type ColorPalette = {
  id: string
  label: string
  blurb: string
  card: string
  cardSolid: string
  cardBorder: string
  accent: string
  accentInk: string
  text: string
  textMuted: string
  scrim: string
  swatch: string
  cardHex: string
  textHex: string
}

function palette(
  id: string,
  label: string,
  blurb: string,
  colors: {
    cardFrom: string
    cardTo: string
    cardHex: string
    border: string
    accent: string
    accentInk: string
    text: string
    textMuted: string
    scrim: string
  },
): ColorPalette {
  return {
    id,
    label,
    blurb,
    card: `linear-gradient(150deg, ${colors.cardFrom}, ${colors.cardTo})`,
    cardSolid: colors.cardTo,
    cardBorder: colors.border,
    accent: colors.accent,
    accentInk: colors.accentInk,
    text: colors.text,
    textMuted: colors.textMuted,
    scrim: colors.scrim,
    swatch: `linear-gradient(135deg, ${colors.accent} 0 34%, ${colors.cardHex} 34% 100%)`,
    cardHex: colors.cardHex,
    textHex: colors.text,
  }
}

export const WALLPAPER_PALETTES: Record<WallpaperId, readonly ColorPalette[]> = {
  ridge: [
    palette('gold', 'طلایی افق', 'کارت سبزآبی تیره با تأکید طلایی', {
      cardFrom: 'rgb(12 36 48 / 0.94)',
      cardTo: 'rgb(8 24 34 / 0.97)',
      cardHex: '#0c2430',
      border: 'rgb(232 196 122 / 0.28)',
      accent: '#e8c47a',
      accentInk: '#1a1408',
      text: '#f4efe4',
      textMuted: 'rgb(220 214 196 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(8 22 32 / 0.58) 0%, rgb(8 22 32 / 0.34) 42%, rgb(6 16 24 / 0.7) 100%)',
    }),
    palette('teal', 'فیروزه شب', 'کارت سرمه‌ای با تأکید فیروزه‌ای', {
      cardFrom: 'rgb(10 32 44 / 0.94)',
      cardTo: 'rgb(6 20 30 / 0.97)',
      cardHex: '#0a2030',
      border: 'rgb(110 206 196 / 0.28)',
      accent: '#6ecec4',
      accentInk: '#06201c',
      text: '#eef8f6',
      textMuted: 'rgb(196 222 218 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(6 24 32 / 0.6) 0%, rgb(6 24 32 / 0.36) 42%, rgb(4 16 22 / 0.72) 100%)',
    }),
    palette('sand', 'شن گرم', 'کارت سنگی تیره با تأکید شنی', {
      cardFrom: 'rgb(28 32 36 / 0.94)',
      cardTo: 'rgb(16 20 24 / 0.97)',
      cardHex: '#1c2024',
      border: 'rgb(214 176 132 / 0.28)',
      accent: '#d6b084',
      accentInk: '#1c140c',
      text: '#f6f0e8',
      textMuted: 'rgb(222 210 196 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(16 18 20 / 0.58) 0%, rgb(16 18 20 / 0.34) 42%, rgb(10 12 14 / 0.72) 100%)',
    }),
  ],
  dusk: [
    palette('amber', 'کهربای غروب', 'کارت آلویی تیره با تأکید کهربایی', {
      cardFrom: 'rgb(42 22 36 / 0.94)',
      cardTo: 'rgb(26 12 24 / 0.97)',
      cardHex: '#2a1624',
      border: 'rgb(240 186 106 / 0.3)',
      accent: '#f0ba6a',
      accentInk: '#241408',
      text: '#f8efe4',
      textMuted: 'rgb(232 210 190 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(28 12 24 / 0.55) 0%, rgb(28 12 24 / 0.32) 42%, rgb(18 8 16 / 0.7) 100%)',
    }),
    palette('coral', 'مرجان', 'کارت شرابی تیره با تأکید مرجانی', {
      cardFrom: 'rgb(40 18 28 / 0.94)',
      cardTo: 'rgb(24 10 18 / 0.97)',
      cardHex: '#28121c',
      border: 'rgb(232 122 106 / 0.3)',
      accent: '#e87a6a',
      accentInk: '#2a0e0c',
      text: '#fbeeea',
      textMuted: 'rgb(232 200 194 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(26 10 18 / 0.56) 0%, rgb(26 10 18 / 0.32) 42%, rgb(16 6 12 / 0.72) 100%)',
    }),
    palette('violet', 'بنفش شب', 'کارت نیلی تیره با تأکید بنفش', {
      cardFrom: 'rgb(28 20 48 / 0.94)',
      cardTo: 'rgb(16 12 32 / 0.97)',
      cardHex: '#1c1430',
      border: 'rgb(186 156 232 / 0.28)',
      accent: '#ba9ce8',
      accentInk: '#160e28',
      text: '#f3eefc',
      textMuted: 'rgb(214 204 232 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(16 10 32 / 0.58) 0%, rgb(16 10 32 / 0.34) 42%, rgb(10 6 22 / 0.72) 100%)',
    }),
  ],
  aurora: [
    palette('mint', 'نعنایی', 'کارت سبزآبی تیره با تأکید نعنایی', {
      cardFrom: 'rgb(8 32 36 / 0.94)',
      cardTo: 'rgb(4 20 24 / 0.97)',
      cardHex: '#082024',
      border: 'rgb(110 232 196 / 0.28)',
      accent: '#6ee8c4',
      accentInk: '#042018',
      text: '#eefaf6',
      textMuted: 'rgb(190 226 214 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(4 18 22 / 0.58) 0%, rgb(4 18 22 / 0.34) 42%, rgb(2 12 16 / 0.72) 100%)',
    }),
    palette('ice', 'یخی', 'کارت سرمه‌ای با تأکید آبی یخی', {
      cardFrom: 'rgb(10 24 40 / 0.94)',
      cardTo: 'rgb(6 14 28 / 0.97)',
      cardHex: '#0a1828',
      border: 'rgb(146 188 255 / 0.28)',
      accent: '#92bcff',
      accentInk: '#0a1428',
      text: '#eef4fc',
      textMuted: 'rgb(196 214 236 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(6 14 28 / 0.6) 0%, rgb(6 14 28 / 0.36) 42%, rgb(4 8 18 / 0.74) 100%)',
    }),
    palette('lilac', 'بنفش شفق', 'کارت ارغوانی تیره با تأکید یاسی', {
      cardFrom: 'rgb(24 16 40 / 0.94)',
      cardTo: 'rgb(14 10 28 / 0.97)',
      cardHex: '#181028',
      border: 'rgb(196 164 255 / 0.28)',
      accent: '#c4a4ff',
      accentInk: '#160e28',
      text: '#f4eefc',
      textMuted: 'rgb(216 206 236 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(12 8 26 / 0.58) 0%, rgb(12 8 26 / 0.34) 42%, rgb(8 4 18 / 0.74) 100%)',
    }),
  ],
  'pier-rain': [
    palette('rain', 'آبی باران', 'کارت سرمه‌ای با تأکید آبی فولادی', {
      cardFrom: 'rgb(16 24 40 / 0.94)',
      cardTo: 'rgb(10 16 28 / 0.97)',
      cardHex: '#101828',
      border: 'rgb(142 176 214 / 0.28)',
      accent: '#8eb0d6',
      accentInk: '#0c1420',
      text: '#eef3fa',
      textMuted: 'rgb(198 212 230 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(8 12 22 / 0.62) 0%, rgb(8 12 22 / 0.4) 42%, rgb(6 8 16 / 0.76) 100%)',
    }),
    palette('mist', 'نقره مه', 'کارت زغالی با تأکید نقره‌ای', {
      cardFrom: 'rgb(22 24 30 / 0.94)',
      cardTo: 'rgb(12 14 18 / 0.97)',
      cardHex: '#16181e',
      border: 'rgb(196 204 214 / 0.26)',
      accent: '#c4ccd6',
      accentInk: '#14161a',
      text: '#f4f6f8',
      textMuted: 'rgb(206 212 220 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(10 12 16 / 0.64) 0%, rgb(10 12 16 / 0.42) 42%, rgb(6 8 12 / 0.78) 100%)',
    }),
    palette('lamp', 'کهربا فانوس', 'کارت سرمه‌ای با تأکید کهربایی گرم', {
      cardFrom: 'rgb(18 22 36 / 0.94)',
      cardTo: 'rgb(10 14 24 / 0.97)',
      cardHex: '#121624',
      border: 'rgb(226 184 112 / 0.3)',
      accent: '#e2b870',
      accentInk: '#1c1408',
      text: '#f6f0e6',
      textMuted: 'rgb(220 210 190 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(10 12 22 / 0.62) 0%, rgb(10 12 22 / 0.4) 42%, rgb(6 8 16 / 0.76) 100%)',
    }),
  ],
  'misty-peaks': [
    palette('fog', 'مه بنفش', 'کارت بنفش تیره با تأکید یاسی', {
      cardFrom: 'rgb(32 26 48 / 0.94)',
      cardTo: 'rgb(20 16 34 / 0.97)',
      cardHex: '#201a30',
      border: 'rgb(196 176 230 / 0.28)',
      accent: '#c4b0e6',
      accentInk: '#1a1228',
      text: '#f4eefc',
      textMuted: 'rgb(214 204 232 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(16 12 28 / 0.62) 0%, rgb(16 12 28 / 0.4) 42%, rgb(10 8 20 / 0.76) 100%)',
    }),
    palette('stone', 'سنگ خاکستری', 'کارت زغالی با تأکید خاکستری سرد', {
      cardFrom: 'rgb(24 26 32 / 0.94)',
      cardTo: 'rgb(14 16 20 / 0.97)',
      cardHex: '#181a20',
      border: 'rgb(176 186 198 / 0.26)',
      accent: '#b0bac6',
      accentInk: '#14161a',
      text: '#f3f5f7',
      textMuted: 'rgb(204 210 218 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(12 14 18 / 0.64) 0%, rgb(12 14 18 / 0.42) 42%, rgb(8 10 14 / 0.78) 100%)',
    }),
    palette('pine', 'کاج تیره', 'کارت سبزجنگلی تیره با تأکید کاجی', {
      cardFrom: 'rgb(16 28 28 / 0.94)',
      cardTo: 'rgb(10 18 20 / 0.97)',
      cardHex: '#101c1c',
      border: 'rgb(126 184 154 / 0.28)',
      accent: '#7eb89a',
      accentInk: '#0c1812',
      text: '#eef6f2',
      textMuted: 'rgb(196 218 208 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(8 16 16 / 0.62) 0%, rgb(8 16 16 / 0.4) 42%, rgb(6 12 12 / 0.76) 100%)',
    }),
  ],
  'line-mountains': [
    palette('ink', 'خط سفید', 'کارت تقریباً مشکی با تأکید سفید', {
      cardFrom: 'rgb(16 16 18 / 0.95)',
      cardTo: 'rgb(8 8 10 / 0.98)',
      cardHex: '#101012',
      border: 'rgb(232 232 236 / 0.22)',
      accent: '#e8e8ec',
      accentInk: '#121214',
      text: '#f6f6f8',
      textMuted: 'rgb(210 210 216 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(6 6 8 / 0.55) 0%, rgb(6 6 8 / 0.32) 42%, rgb(4 4 6 / 0.72) 100%)',
    }),
    palette('navy', 'جوهر آبی', 'کارت زغالی با تأکید آبی جوهری', {
      cardFrom: 'rgb(14 18 28 / 0.95)',
      cardTo: 'rgb(8 10 18 / 0.98)',
      cardHex: '#0e121c',
      border: 'rgb(122 158 214 / 0.28)',
      accent: '#7a9ed6',
      accentInk: '#0c1220',
      text: '#eef2fa',
      textMuted: 'rgb(196 208 228 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(6 8 14 / 0.56) 0%, rgb(6 8 14 / 0.34) 42%, rgb(4 6 10 / 0.74) 100%)',
    }),
    palette('copper', 'مس کهنه', 'کارت قهوه‌ای تیره با تأکید مسی', {
      cardFrom: 'rgb(24 18 16 / 0.95)',
      cardTo: 'rgb(14 10 10 / 0.98)',
      cardHex: '#181210',
      border: 'rgb(206 142 98 / 0.3)',
      accent: '#ce8e62',
      accentInk: '#1c1008',
      text: '#f6eee8',
      textMuted: 'rgb(220 204 192 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(10 8 6 / 0.56) 0%, rgb(10 8 6 / 0.34) 42%, rgb(6 4 4 / 0.74) 100%)',
    }),
  ],
  'snow-ridge': [
    palette('snow', 'برف', 'کارت سرمه‌ای تیره با تأکید نقره‌ای', {
      cardFrom: 'rgb(14 20 30 / 0.95)',
      cardTo: 'rgb(8 12 20 / 0.98)',
      cardHex: '#0e141e',
      border: 'rgb(220 228 236 / 0.28)',
      accent: '#dce4ec',
      accentInk: '#12161c',
      text: '#f6f8fa',
      textMuted: 'rgb(210 218 226 / 0.88)',
      scrim:
        'linear-gradient(180deg, rgb(8 12 18 / 0.78) 0%, rgb(8 12 18 / 0.5) 36%, rgb(6 10 16 / 0.82) 100%)',
    }),
    palette('sky', 'آسمان سرد', 'کارت سرمه‌ای با تأکید آبی روشن', {
      cardFrom: 'rgb(12 22 36 / 0.95)',
      cardTo: 'rgb(8 14 26 / 0.98)',
      cardHex: '#0c1624',
      border: 'rgb(154 196 232 / 0.3)',
      accent: '#9ac4e8',
      accentInk: '#0c1420',
      text: '#eef5fb',
      textMuted: 'rgb(198 216 232 / 0.88)',
      scrim:
        'linear-gradient(180deg, rgb(8 14 24 / 0.78) 0%, rgb(8 14 24 / 0.5) 36%, rgb(6 10 18 / 0.82) 100%)',
    }),
    palette('rock', 'صخره', 'کارت زغالی با تأکید سنگی گرم', {
      cardFrom: 'rgb(22 22 24 / 0.95)',
      cardTo: 'rgb(12 12 14 / 0.98)',
      cardHex: '#161618',
      border: 'rgb(196 176 152 / 0.28)',
      accent: '#c4b098',
      accentInk: '#1a140e',
      text: '#f6f2ec',
      textMuted: 'rgb(216 208 198 / 0.88)',
      scrim:
        'linear-gradient(180deg, rgb(10 10 12 / 0.8) 0%, rgb(10 10 12 / 0.52) 36%, rgb(8 8 10 / 0.84) 100%)',
    }),
  ],
  astronaut: [
    palette('flame', 'شعله نارنجی', 'کارت سرمه‌ای فضا با تأکید نارنجی', {
      cardFrom: 'rgb(18 22 36 / 0.94)',
      cardTo: 'rgb(10 14 24 / 0.97)',
      cardHex: '#121624',
      border: 'rgb(232 140 74 / 0.32)',
      accent: '#e88c4a',
      accentInk: '#241208',
      text: '#f8f0e8',
      textMuted: 'rgb(226 206 190 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(8 10 18 / 0.58) 0%, rgb(8 10 18 / 0.36) 42%, rgb(6 8 14 / 0.72) 100%)',
    }),
    palette('saturn', 'حلقه زحل', 'کارت قهوه‌ای‌سرمه‌ای با تأکید طلایی', {
      cardFrom: 'rgb(24 22 28 / 0.94)',
      cardTo: 'rgb(14 12 18 / 0.97)',
      cardHex: '#18161c',
      border: 'rgb(214 176 112 / 0.3)',
      accent: '#d6b070',
      accentInk: '#1c1408',
      text: '#f6f0e6',
      textMuted: 'rgb(220 208 188 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(10 10 16 / 0.58) 0%, rgb(10 10 16 / 0.36) 42%, rgb(6 6 12 / 0.72) 100%)',
    }),
    palette('moon', 'ماه خاکستری', 'کارت زغالی با تأکید خاکستری ماه', {
      cardFrom: 'rgb(22 24 28 / 0.94)',
      cardTo: 'rgb(12 14 18 / 0.97)',
      cardHex: '#16181c',
      border: 'rgb(176 184 192 / 0.26)',
      accent: '#b0b8c0',
      accentInk: '#141618',
      text: '#f3f5f7',
      textMuted: 'rgb(204 210 216 / 0.86)',
      scrim:
        'linear-gradient(180deg, rgb(8 10 14 / 0.6) 0%, rgb(8 10 14 / 0.38) 42%, rgb(6 8 12 / 0.74) 100%)',
    }),
  ],
}

export const DEFAULT_PALETTE_IDS: Record<WallpaperId, string> = {
  ridge: 'gold',
  dusk: 'amber',
  aurora: 'mint',
  'pier-rain': 'rain',
  'misty-peaks': 'fog',
  'line-mountains': 'ink',
  'snow-ridge': 'snow',
  astronaut: 'flame',
}

export function palettesFor(wallpaperId: WallpaperId): readonly ColorPalette[] {
  return WALLPAPER_PALETTES[wallpaperId]
}

export function isPaletteId(wallpaperId: WallpaperId, value: unknown): value is string {
  return typeof value === 'string' && WALLPAPER_PALETTES[wallpaperId].some((item) => item.id === value)
}

export function normalizePaletteId(wallpaperId: WallpaperId, value: unknown): string {
  return isPaletteId(wallpaperId, value) ? value : DEFAULT_PALETTE_IDS[wallpaperId]
}

export function resolvePalette(wallpaperId: WallpaperId, paletteId: unknown): ColorPalette {
  const id = normalizePaletteId(wallpaperId, paletteId)
  return WALLPAPER_PALETTES[wallpaperId].find((item) => item.id === id) ?? WALLPAPER_PALETTES[wallpaperId][0]
}

export function normalizeWallpaperPalettes(
  value: unknown,
): Partial<Record<WallpaperId, string>> {
  if (!value || typeof value !== 'object') return {}
  const next: Partial<Record<WallpaperId, string>> = {}
  for (const wallpaperId of WALLPAPERS) {
    const stored = (value as Record<string, unknown>)[wallpaperId]
    if (isPaletteId(wallpaperId, stored)) next[wallpaperId] = stored
  }
  return next
}

export function paletteAfterWallpaperChange(
  wallpaperId: WallpaperId,
  remembered: Partial<Record<WallpaperId, string>> | undefined,
): string {
  return normalizePaletteId(wallpaperId, remembered?.[wallpaperId])
}

/** Applies card, accent, and text tokens for the selected wallpaper palette. */
export function applyPalette(wallpaperId: WallpaperId, paletteId: unknown) {
  const palette = resolvePalette(wallpaperId, paletteId)
  const root = document.documentElement
  root.dataset.palette = palette.id
  root.style.setProperty('--palette-card', palette.card)
  root.style.setProperty('--palette-card-solid', palette.cardSolid)
  root.style.setProperty('--palette-card-border', palette.cardBorder)
  root.style.setProperty('--palette-accent', palette.accent)
  root.style.setProperty('--palette-accent-ink', palette.accentInk)
  root.style.setProperty('--palette-text', palette.text)
  root.style.setProperty('--palette-text-muted', palette.textMuted)
  root.style.setProperty('--palette-scrim', palette.scrim)
  root.style.setProperty('--amber', palette.accent)
  root.style.setProperty('--amber-ink', palette.accentInk)
  root.style.setProperty('--foreground', palette.text)
  root.style.setProperty('--text-muted', palette.textMuted)
  root.style.setProperty('--glass-solid', palette.cardSolid)
  root.style.setProperty('--glass-border', palette.cardBorder)
  root.style.setProperty('--card-foreground', palette.text)
  root.style.setProperty('--popover-foreground', palette.text)
}
