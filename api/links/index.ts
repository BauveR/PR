import { linksQuerySchema, newsBatchInputSchema } from '../../shared/schemas'
import { createLinks } from '../_lib/createLinks'
import { handler, HttpError, json, readJson } from '../_lib/http'
import { createOgMetadataFetcher, type MetadataFetcher } from '../_lib/metadata/MetadataFetcher'
import { requireAdmin } from '../_lib/session'
import { getStorage, type Storage } from '../_lib/storage'

/** GET ?clientId=: noticias del cliente · POST: añadir un lote de enlaces. Solo administración. */
export function createLinksHandlers(storage: () => Storage = getStorage, fetcher: MetadataFetcher = createOgMetadataFetcher()) {
  const assertClient = async (clientId: string) => {
    if (!(await storage().getClient(clientId))) throw new HttpError(404, 'not_found')
  }
  return {
    GET: handler(async (request) => {
      requireAdmin(request)
      const query = linksQuerySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams))
      if (!query.success) throw new HttpError(400, 'invalid_input')
      await assertClient(query.data.clientId)
      return json(await storage().listLinks(query.data.clientId))
    }),
    POST: handler(async (request) => {
      requireAdmin(request)
      const input = await readJson(request, newsBatchInputSchema)
      await assertClient(input.clientId)
      const urls = [...new Set(input.urls)]
      return json({ created: await createLinks(storage(), fetcher, { ...input, urls }) }, { status: 201 })
    }),
  }
}

export const { GET, POST } = createLinksHandlers()
