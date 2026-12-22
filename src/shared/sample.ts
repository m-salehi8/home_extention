import { DEFAULT_SHORTCUTS } from '@/shared/defaults'
import { yesterdayKey } from '@/shared/quest'
import type { AppState, IntentCard } from '@/shared/types'

const DAY = 86_400_000

function card(
  partial: Omit<IntentCard, 'favicon' | 'status' | 'lastOpenedAt' | 'description' | 'source'> &
    Partial<Pick<IntentCard, 'status' | 'lastOpenedAt' | 'description' | 'source'>>,
): IntentCard {
  return {
    favicon: '',
    status: 'inbox',
    lastOpenedAt: null,
    description: '',
    source: 'manual',
    ...partial,
  }
}

export function sampleState(now = Date.now()): AppState {
  return {
    wallpaperId: 'misty-peaks',
    paletteId: 'fog',
    wallpaperPalettes: { 'misty-peaks': 'fog' },
    uiThemeId: 'slidecraft',
    dailyNote: 'امشب مخزن کدی ذخیره‌شده را کلون کن و فقط README را بخوان.',
    searchEngine: 'google',
    totpAccounts: [],
    codesHidden: true,
    streakCount: 2,
    streakDay: yesterdayKey(),
    dailyQuest: null,
    shortcuts: DEFAULT_SHORTCUTS,
    clipboardItems: [],
    tasks: [],
    cards: [
      ...[
        'youtube.com',
        'telegram.org',
        'mail.google.com',
        'drive.google.com',
        'translate.google.com',
        'calendar.google.com',
        'chatgpt.com',
        'github.com',
      ].map((host, i) =>
        card({
          id: 'sample-quick-' + i,
          url: 'https://' + host + '/',
          title: [
            'YouTube',
            'Telegram',
            'Gmail',
            'Google Drive',
            'Google Translate',
            'Google Calendar',
            'ChatGPT',
            'GitHub',
          ][i],
          intent: null,
          type: 'tool',
          note: '',
          excerpt: '',
          createdAt: now - i * 100000,
          starred: i === 0 || i === 3,
        }),
      ),
      card({
        id: 'sample-repo',
        starred: true,
        url: 'https://github.com/vitejs/vite',
        title: 'vitejs/vite',
        type: 'repo',
        intent: 'learn',
        note: 'ببینم ساختار پلاگین‌های Vite چطور جدا شده.',
        excerpt: 'Next Generation Frontend Tooling',
        createdAt: now - 5 * DAY,
      }),
      card({
        id: 'sample-tool',
        url: 'https://www.figma.com',
        title: 'Figma',
        type: 'tool',
        intent: 'try',
        note: 'برای وایرفریم صفحهٔ خانه امتحانش کنم.',
        excerpt: '',
        createdAt: now - 1 * DAY,
      }),
      card({
        id: 'sample-skill',
        url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter',
        title: 'backdrop-filter - CSS | MDN',
        type: 'skill',
        intent: 'learn',
        note: 'برای محو کردن پس‌زمینه امتحانش کنم.',
        excerpt: 'The backdrop-filter CSS property lets you apply graphical effects',
        createdAt: now - 8 * DAY,
      }),
      card({
        id: 'sample-product',
        url: 'https://www.digikala.com',
        title: 'دیجی‌کالا',
        type: 'product',
        intent: 'compare',
        note: 'قیمت هدفون را با فروشگاه دیگر مقایسه کنم.',
        excerpt: '',
        createdAt: now - 2 * DAY,
      }),
      card({
        id: 'sample-read',
        url: 'https://react.dev/learn',
        title: 'Quick Start – React',
        type: 'skill',
        intent: 'read',
        note: '',
        excerpt: 'Welcome to the React documentation!',
        createdAt: now - 4 * DAY,
      }),
      card({
        id: 'sample-bookmark',
        url: 'https://ui.shadcn.com',
        title: 'shadcn/ui',
        type: 'tool',
        intent: null,
        note: '',
        excerpt: '',
        description: 'Beautifully designed components you can copy and paste into your apps.',
        source: 'bookmark',
        createdAt: now - 20 * 60_000,
      }),
    ],
  }
}
