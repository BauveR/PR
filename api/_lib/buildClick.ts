import type { ClickEvent, NewsLink } from '../../shared/types'
import { detectDevice } from './device'

/** Solo el dominio de procedencia: nunca la ruta ni la query (pueden llevar datos personales). */
function referrerHost(value: string | null): string | undefined {
  if (!value || !URL.canParse(value)) return undefined
  const { protocol, hostname } = new URL(value)
  return ['http:', 'https:'].includes(protocol) && hostname ? hostname.slice(0, 255) : undefined
}

/**
 * Clic compatible con RGPD: fecha, dominio de referencia, país aproximado (cabecera de Vercel)
 * y tipo de dispositivo. Sin IP, sin user-agent completo, sin identificadores.
 */
export function buildClick(link: NewsLink, request: Request, now = new Date()): ClickEvent {
  const country = request.headers.get('x-vercel-ip-country')?.toUpperCase()
  const referrer = referrerHost(request.headers.get('referer'))
  return {
    linkId: link.id,
    clientId: link.clientId,
    at: now.toISOString(),
    device: detectDevice(request.headers.get('user-agent')),
    ...(referrer ? { referrer } : {}),
    ...(country && /^[A-Z]{2}$/.test(country) ? { country } : {}),
  }
}
