import type { NewsLink } from './types'
import { slugify } from './text'

/** UTM de una noticia: utm_source = medio, utm_campaign = editable. */
export function utmFor(outlet: string, campaign: string): { source: string; campaign: string } {
  return { source: slugify(outlet) || 'medio', campaign: campaign.trim() }
}

/** URL de destino final de `/r/{slug}`: la original más los UTM, si los tiene. */
export function destinationUrl(link: Pick<NewsLink, 'url' | 'utm'>): string {
  if (!link.utm) return link.url
  const url = new URL(link.url)
  url.searchParams.set('utm_source', link.utm.source)
  url.searchParams.set('utm_campaign', link.utm.campaign)
  return url.toString()
}
