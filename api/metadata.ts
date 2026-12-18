import { metadataRequestSchema } from '../shared/schemas'
import { handler, HttpError, json, readJson } from './_lib/http'
import { createOgMetadataFetcher, type MetadataFetcher } from './_lib/metadata/MetadataFetcher'
import { FetchError } from './_lib/metadata/safeGet'
import { SsrfError } from './_lib/metadata/ssrf'
import { requireAdmin } from './_lib/session'

/** POST { url }: título, medio, fecha e imagen de una noticia. Solo administración (no es un proxy abierto). */
export function createMetadataHandlers(fetcher: MetadataFetcher = createOgMetadataFetcher()) {
  return {
    POST: handler(async (request) => {
      requireAdmin(request)
      const { url } = await readJson(request, metadataRequestSchema)
      try {
        return json(await fetcher.fetch(url))
      } catch (error) {
        if (error instanceof SsrfError) throw new HttpError(400, 'blocked_url')
        if (error instanceof FetchError) throw new HttpError(502, 'fetch_failed')
        throw error
      }
    }),
  }
}

export const { POST } = createMetadataHandlers()
