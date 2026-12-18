import { computeStats, type PublicReport } from '../../shared/stats'
import { handler, json } from '../_lib/http'
import { pathParam } from '../_lib/params'
import { readRange } from '../_lib/range'
import { requireReportAccess } from '../_lib/reportToken'
import { getStorage, type Storage } from '../_lib/storage'

/**
 * GET ?token=&from=&to=: reporte público de un cliente. Sin sesión: el acceso lo da el token
 * firmado, que solo vale para este cliente. Nunca se indexa ni se guarda en caché.
 */
export function createReportHandlers(storage: () => Storage = getStorage) {
  return {
    GET: handler(async (request) => {
      const token = new URL(request.url).searchParams.get('token')
      const client = await requireReportAccess(storage(), pathParam(request, 'clientId'), token)
      const range = readRange(request)
      const [links, clicks] = await Promise.all([storage().listLinks(client.id), storage().listClicks(client.id, range)])
      const { name, logoUrl, brandColor } = client
      const report: PublicReport = { client: { name, brandColor, ...(logoUrl ? { logoUrl } : {}) }, stats: computeStats(links, clicks, range) }
      return json(report, { headers: { 'x-robots-tag': 'noindex, nofollow' } })
    }),
  }
}

export const { GET } = createReportHandlers()
