export type Sealed = { version: 1; salt: string; iv: string; data: string }
const utf8 = new TextEncoder()
const random = (n: number) => crypto.getRandomValues(new Uint8Array(n))
function encode(bytes: Uint8Array) {
  let result = ''
  for (let i = 0; i < bytes.length; i += 8192) {
    result += String.fromCharCode(...bytes.subarray(i, i + 8192))
  }
  return btoa(result)
}
const decode = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))

export async function derive(password: string, salt = encode(random(16))) {
  const material = await crypto.subtle.importKey('raw', utf8.encode(password), 'PBKDF2', false, [
    'deriveKey',
  ])
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: decode(salt), iterations: 600000, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
  return { salt, key }
}

export type Unlock = Awaited<ReturnType<typeof derive>>

export async function seal(
  value: unknown,
  access: Unlock,
  purpose: 'backup' | 'accounts',
): Promise<Sealed> {
  const iv = random(12)
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: utf8.encode(purpose) },
    access.key,
    utf8.encode(JSON.stringify(value)),
  )
  return { version: 1, salt: access.salt, iv: encode(iv), data: encode(new Uint8Array(encrypted)) }
}

export async function unseal(
  box: Sealed,
  access: Unlock,
  purpose: 'backup' | 'accounts',
): Promise<unknown> {
  if (box.version !== 1) throw new Error('Unsupported version')
  const bytes = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: decode(box.iv), additionalData: utf8.encode(purpose) },
    access.key,
    decode(box.data),
  )
  return JSON.parse(new TextDecoder().decode(bytes))
}
