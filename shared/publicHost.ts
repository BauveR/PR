const INTERNAL_SUFFIX = /(^|\.)(localhost|local|internal|localdomain|lan|home\.arpa|intranet)$/i
const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/

/**
 * ¿Parece un dominio público? Una noticia se publica en un dominio, nunca en una IP
 * ni en un nombre interno. Funciona igual en el navegador y en el servidor.
 */
export function isPublicHostname(hostname: string): boolean {
  const host = hostname.toLowerCase()
  if (host.startsWith('[') || IPV4.test(host)) return false
  if (!host.includes('.') || INTERNAL_SUFFIX.test(host)) return false
  return true
}
