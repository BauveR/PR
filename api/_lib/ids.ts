import { randomBytes, randomInt } from 'node:crypto'

const BASE62 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

/** Id opaco y no adivinable (16 caracteres base64url). */
export function newId(): string {
  return randomBytes(12).toString('base64url')
}

/** Slug corto para `/r/{slug}` (base62, aleatorio criptográfico). */
export function newSlug(length = 8): string {
  return Array.from({ length }, () => BASE62[randomInt(BASE62.length)]).join('')
}
