import type { CardType } from '@/shared/types'

const REPO_HOSTS = ['github.com', 'gitlab.com', 'bitbucket.org', 'codeberg.org']
const SKILL_HOSTS = [
  'coursera.org',
  'udemy.com',
  'edx.org',
  'skillshare.com',
  'frontendmasters.com',
  'egghead.io',
  'youtube.com',
  'youtu.be',
  'developer.mozilla.org',
  'freecodecamp.org',
  'react.dev',
  'vuejs.org',
  'typescriptlang.org',
  'web.dev',
  'css-tricks.com',
]
const PRODUCT_HOSTS = [
  'digikala.com',
  'amazon.',
  'aliexpress.',
  'ebay.',
  'etsy.com',
  'apple.com',
  'samsung.com',
  'torob.com',
  'basalam.com',
]
const TOOL_HOSTS = [
  'figma.com',
  'notion.so',
  'linear.app',
  'vercel.com',
  'npmjs.com',
  'stackoverflow.com',
  'codepen.io',
  'canva.com',
  'miro.com',
]

export function detectCardType(url: string): CardType {
  let host = ''
  let path = ''
  try {
    const parsed = new URL(url)
    host = parsed.hostname.replace(/^www\./, '').toLowerCase()
    path = parsed.pathname.toLowerCase()
  } catch {
    return 'other'
  }

  if (REPO_HOSTS.some((item) => host === item || host.endsWith(`.${item}`))) {
    const parts = path.split('/').filter(Boolean)
    if (parts.length >= 2) return 'repo'
    return 'tool'
  }
  if (SKILL_HOSTS.some((item) => host === item || host.endsWith(`.${item}`))) return 'skill'
  if (PRODUCT_HOSTS.some((item) => host.includes(item))) return 'product'
  if (TOOL_HOSTS.some((item) => host === item || host.endsWith(`.${item}`))) return 'tool'
  if (path.includes('/product') || path.includes('/dp/')) return 'product'
  return 'other'
}
