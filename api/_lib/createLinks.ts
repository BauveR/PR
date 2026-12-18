import type { NewsBatchInput, NewsLink } from '../../shared/types'
import { utmFor } from '../../shared/utm'
import { mapWithConcurrency } from './concurrency'
import { newId, newSlug } from './ids'
import type { MetadataFetcher } from './metadata/MetadataFetcher'
import type { Storage } from './storage'

export interface CreatedLink {
  link: NewsLink
  /** `failed`: no se pudieron obtener los metadatos; hay que revisarla a mano. */
  metadata: 'ok' | 'failed'
}

async function uniqueSlug(storage: Storage): Promise<string> {
  for (;;) {
    const slug = newSlug()
    if (!(await storage.getLinkBySlug(slug))) return slug
  }
}

/** Crea las noticias de un lote: metadatos en paralelo (máx. 5), slug propio y UTM opcional. */
export async function createLinks(storage: Storage, fetcher: MetadataFetcher, input: NewsBatchInput): Promise<CreatedLink[]> {
  const created = await mapWithConcurrency(input.urls, 5, async (url): Promise<CreatedLink> => {
    const fallback = { title: url.slice(0, 300), outlet: new URL(url).hostname.replace(/^www\./, '') }
    const meta = await fetcher.fetch(url).catch(() => null)
    const { title, outlet, publishedAt, imageUrl } = { ...fallback, ...meta }
    const now = new Date().toISOString()
    const link: NewsLink = {
      id: newId(),
      clientId: input.clientId,
      slug: await uniqueSlug(storage),
      url,
      title,
      outlet,
      ...(publishedAt ? { publishedAt } : {}),
      ...(imageUrl ? { imageUrl } : {}),
      ...(input.utmCampaign ? { utm: utmFor(outlet, input.utmCampaign) } : {}),
      demo: false,
      createdAt: now,
    }
    return { link, metadata: meta?.title ? 'ok' : 'failed' }
  })
  for (const { link } of created) await storage.saveLink(link)
  return created
}
