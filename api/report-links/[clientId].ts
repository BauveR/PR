import { reportLinkInputSchema } from '../../shared/schemas'
import type { Client } from '../../shared/types'
import { readAuthEnv } from '../_lib/env'
import { handler, HttpError, json, readJson } from '../_lib/http'
import { pathParam } from '../_lib/params'
import { createReportToken } from '../_lib/reportToken'
import { requireAdmin } from '../_lib/session'
import { getStorage, type Storage } from '../_lib/storage'

/** Ruta pública del reporte; el token va en la query y nunca se guarda en el servidor. */
export const reportPath = (clientId: string, token: string) =>
  `/report/${encodeURIComponent(clientId)}?token=${encodeURIComponent(token)}`

/**
 * POST: crea un enlace firmado al reporte del cliente (los anteriores siguen valiendo).
 * DELETE: revoca todos los enlaces del cliente subiendo su versión. Solo administración.
 */
export function createReportLinkHandlers(storage: () => Storage = getStorage) {
  const find = async (request: Request): Promise<Client> => {
    const client = await storage().getClient(pathParam(request, 'clientId'))
    if (!client) throw new HttpError(404, 'not_found')
    return client
  }

  return {
    POST: handler(async (request) => {
      requireAdmin(request)
      const { days } = await readJson(request, reportLinkInputSchema)
      const client = await find(request)
      const { token, expiresAt } = createReportToken(readAuthEnv().secret, client, days)
      return json({ path: reportPath(client.id, token), expiresAt }, { status: 201 })
    }),
    DELETE: handler(async (request) => {
      requireAdmin(request)
      const client = await find(request)
      await storage().saveClient({ ...client, reportTokenVersion: client.reportTokenVersion + 1 })
      return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } })
    }),
  }
}

export const { POST, DELETE } = createReportLinkHandlers()
