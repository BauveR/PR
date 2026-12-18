import { lookup as dnsLookup, type LookupAddress } from 'node:dns'
import { BlockList, isIP, type LookupFunction } from 'node:net'

/** URL o dirección no permitida (red privada, localhost, metadatos de la nube...). */
export class SsrfError extends Error {
  constructor() {
    super('blocked_url')
    this.name = 'SsrfError'
  }
}

const blocked = new BlockList()
for (const [net, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15],
  ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const) blocked.addSubnet(net, prefix, 'ipv4')
for (const [net, prefix] of [
  ['::', 128], ['::1', 128], ['64:ff9b::', 96], ['100::', 64],
  ['2001:db8::', 32], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8],
] as const) blocked.addSubnet(net, prefix, 'ipv6')

/** ¿Es una IP pública enrutable? Bloquea privadas, loopback, link-local (169.254.169.254) y reservadas. */
export function isPublicAddress(ip: string): boolean {
  const family = isIP(ip)
  if (family === 0) return false
  // IPv4 mapeada en IPv6 (::ffff:a.b.c.d): nunca es un destino público legítimo
  if (family === 6 && /^::ffff:/i.test(ip)) return false
  return !blocked.check(ip, family === 4 ? 'ipv4' : 'ipv6')
}

const BLOCKED_HOST = /(^|\.)(localhost|local|internal|localdomain|home\.arpa)$/i
export const DEFAULT_PORTS = ['', '80', '443']

/** Valida una URL antes de pedirla (y tras cada redirección). */
export function assertSafeUrl(raw: string, allowedPorts = DEFAULT_PORTS): URL {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new SsrfError()
  }
  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (!['http:', 'https:'].includes(url.protocol)) throw new SsrfError()
  if (url.username || url.password || !allowedPorts.includes(url.port)) throw new SsrfError()
  if (BLOCKED_HOST.test(host) || !host.includes('.') && isIP(host) === 0) throw new SsrfError()
  if (isIP(host) !== 0 && !isPublicAddress(host)) throw new SsrfError()
  return url
}

/** Todas las direcciones resueltas deben ser públicas. */
export function checkAddresses(addresses: LookupAddress[]): LookupAddress[] {
  if (addresses.length === 0 || addresses.some((a) => !isPublicAddress(a.address))) throw new SsrfError()
  return addresses
}

/**
 * `lookup` para http(s).request: valida la IP real a la que se va a conectar,
 * lo que también evita el DNS rebinding entre validar y conectar.
 */
export const safeLookup: LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { all: true, family: options.family ?? 0 }, (error, addresses) => {
    if (error) return callback(error, '', 0)
    try {
      const safe = checkAddresses(addresses)
      const first = safe[0] as LookupAddress
      if ((options as { all?: boolean }).all) return (callback as (e: null, a: LookupAddress[]) => void)(null, safe)
      callback(null, first.address, first.family)
    } catch (e) {
      callback(e as NodeJS.ErrnoException, '', 0)
    }
  })
}
