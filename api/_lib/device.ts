import type { DeviceType } from '../../shared/types'

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|whatsapp|telegram|skype|discord|vkshare|curl|wget|python-requests|headless/i
const TABLET = /ipad|tablet|kindle|silk|playbook|(android(?!.*mobile))/i
const MOBILE = /mobi|iphone|ipod|windows phone|blackberry|opera mini|android.*mobile/i

/** Tipo de dispositivo a partir del user-agent. El user-agent no se guarda. */
export function detectDevice(userAgent: string | null): DeviceType {
  if (!userAgent) return 'bot'
  if (BOT.test(userAgent)) return 'bot'
  if (TABLET.test(userAgent)) return 'tablet'
  if (MOBILE.test(userAgent)) return 'mobile'
  return 'desktop'
}
