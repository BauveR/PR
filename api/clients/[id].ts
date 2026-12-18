import { clientInputSchema } from '../../shared/schemas'
import type { Client } from '../../shared/types'
import { handler, HttpError, json, readJson } from '../_lib/http'
import { pathParam } from '../_lib/params'
import { requireAdmin } from '../_lib/session'
import { getStorage, type Storage } from '../_lib/storage'

/** GET: ver un cliente · PUT: editarlo (sustituye nombre, logo, color y email). */
export function createClientHandlers(storage: () => Storage = getStorage) {
  const find = async (request: Request): Promise<Client> => {
    const client = await storage().getClient(pathParam(request, 'id'))
    if (!client) throw new HttpError(404, 'not_found')
    return client
  }

  return {
    GET: handler(async (request) => {
      requireAdmin(request)
      return json(await find(request))
    }),
    PUT: handler(async (request) => {
      requireAdmin(request)
      const current = await find(request)
      const { logoUrl, ...input } = await readJson(request, clientInputSchema)
      const { id, demo, reportTokenVersion, createdAt } = current
      const updated: Client = { id, demo, reportTokenVersion, createdAt, ...input, ...(logoUrl ? { logoUrl } : {}) }
      await storage().saveClient(updated)
      return json(updated)
    }),
  }
}

export const { GET, PUT } = createClientHandlers()
