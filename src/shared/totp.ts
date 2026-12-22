import type { TotpAccount } from '@/shared/types'

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

export function normalizeSecret(secret: string): string {
  return secret.replace(/[\s=-]/g, '').toUpperCase()
}

export function base32Decode(secret: string): Uint8Array {
  const clean = normalizeSecret(secret)
  let bits = 0
  let value = 0
  const bytes: number[] = []

  for (const char of clean) {
    const index = BASE32.indexOf(char)
    if (index === -1) throw new Error('invalid-secret')
    value = (value << 5) | index
    bits += 5
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }

  if (bytes.length === 0) throw new Error('invalid-secret')
  return new Uint8Array(bytes)
}

export function parseTotpInput(raw: string): {
  issuer: string
  account: string
  secret: string
  digits: number
  period: number
} {
  const trimmed = raw.trim()
  if (trimmed.toLowerCase().startsWith('otpauth://')) {
    const url = new URL(trimmed)
    if (url.protocol !== 'otpauth:' || url.host !== 'totp') {
      throw new Error('unsupported-otp')
    }
    if ((url.searchParams.get('algorithm') || 'SHA1').toUpperCase() !== 'SHA1')
      throw new Error('unsupported algorithm')
    const secret = url.searchParams.get('secret')
    if (!secret) throw new Error('invalid-secret')
    const label = decodeURIComponent(url.pathname.replace(/^\//, ''))
    const [labelIssuer, labelAccount] = label.includes(':')
      ? label.split(/:(.*)/).filter(Boolean)
      : ['', label]
    return {
      issuer: url.searchParams.get('issuer') || labelIssuer || 'حساب',
      account: labelAccount || label || 'بدون نام',
      secret: normalizeSecret(secret),
      digits: Number(url.searchParams.get('digits') || 6),
      period: Number(url.searchParams.get('period') || 30),
    }
  }

  return {
    issuer: 'حساب',
    account: 'بدون نام',
    secret: normalizeSecret(trimmed),
    digits: 6,
    period: 30,
  }
}

export async function generateTotp(
  secret: string,
  options: { digits?: number; period?: number; timestamp?: number } = {},
): Promise<string> {
  const digits = options.digits ?? 6
  const period = options.period ?? 30
  const timestamp = options.timestamp ?? Date.now()
  const counter = Math.floor(timestamp / 1000 / period)
  const keyBytes = base32Decode(secret)
  const keyBuffer = keyBytes.buffer.slice(
    keyBytes.byteOffset,
    keyBytes.byteOffset + keyBytes.byteLength,
  ) as ArrayBuffer
  const message = new ArrayBuffer(8)
  const view = new DataView(message)
  view.setUint32(0, Math.floor(counter / 2 ** 32))
  view.setUint32(4, counter >>> 0)

  const key = await crypto.subtle.importKey('raw', keyBuffer, { name: 'HMAC', hash: 'SHA-1' }, false, [
    'sign',
  ])
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, message))
  const offset = mac[mac.length - 1] & 0x0f
  const binary =
    ((mac[offset] & 0x7f) << 24) | (mac[offset + 1] << 16) | (mac[offset + 2] << 8) | mac[offset + 3]

  return String(binary % 10 ** digits).padStart(digits, '0')
}

export function secondsRemaining(period = 30, timestamp = Date.now()): number {
  return period - (Math.floor(timestamp / 1000) % period)
}

export function createTotpId(): string {
  return `totp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function accountFromInput(raw: string, issuer: string, account: string): TotpAccount {
  const parsed = parseTotpInput(raw)
  if (
    ![6, 8].includes(parsed.digits) ||
    !Number.isSafeInteger(parsed.period) ||
    parsed.period <= 0 ||
    parsed.period > 86400
  )
    throw new Error('unsupported settings')
  base32Decode(parsed.secret)
  return {
    id: createTotpId(),
    issuer: issuer.trim() || parsed.issuer,
    account: account.trim() || parsed.account,
    secret: parsed.secret,
    digits: parsed.digits === 8 ? 8 : 6,
    period: parsed.period > 0 ? parsed.period : 30,
  }
}
