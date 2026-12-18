import { clientInputSchema } from '../../shared/schemas'
import type { Client } from '../../shared/types'
import { handler, json, readJson } from '../_lib/http'
import { newId } from '../_lib/ids'
import { requireAdmin } from '../_lib/session'
import { getStorage, type Storage } from '../_lib/storage'

/** GET: listar clientes · POST: crear cliente. Solo administración. */
export function createClientsHandlers(storage: () => Storage = getStorage) {
  return {
    GET: handler(async (request) => {
      requireAdmin(request)
      return json(await storage().listClients())
    }),
    POST: handler(async (request) => {
      requireAdmin(request)
      const input = await readJson(request, clientInputSchema)
      const client: Client = {
        ...input,
        id: newId(),
        demo: false,
        reportTokenVersion: 1,
        createdAt: new Date().toISOString(),
      }
      await storage().saveClient(client)
      return json(client, { status: 201 })
    }),
  }
}

export const { GET, POST } = createClientsHandlers()
