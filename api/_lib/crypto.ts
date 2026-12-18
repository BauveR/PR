import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

/** HMAC-SHA256 en base64url. */
export function hmac(key: string, data: string): string {
  return createHmac('sha256', key).update(data).digest('base64url')
}

/** Comparación en tiempo constante, también con longitudes distintas. */
export function safeEqual(a: string, b: string): boolean {
  const digest = (s: string) => createHash('sha256').update(s).digest()
  return timingSafeEqual(digest(a), digest(b))
}
