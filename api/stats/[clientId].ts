import { computeStats } from '../../shared/stats'
import { handler, HttpError, json } from '../_lib/http'
import { pathParam } from '../_lib/params'
import { readRange } from '../_lib/range'
import { requireAdmin } from '../_lib/session'
import { getStorage, type Storage } from '../_lib/storage'

/** GET ?from=&to=: KPIs, clics por día, rankings y repartos de un cliente. Solo administración. */
export function createStatsHandlers(storage: () => Storage = getStorage) {
  return {
    GET: handler(async (request) => {
      requireAdmin(request)
      const clientId = pathParam(request, 'clientId')
      if (!(await storage().getClient(clientId))) throw new HttpError(404, 'not_found')
      const range = readRange(request)
      const [links, clicks] = await Promise.all([storage().listLinks(clientId), storage().listClicks(clientId, range)])
      return json(computeStats(links, clicks, range))
    }),
  }
}

export const { GET } = createStatsHandlers()
