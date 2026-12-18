import { lastDays } from '../../shared/dates'
import { dateRangeSchema } from '../../shared/schemas'
import { computeStats } from '../../shared/stats'
import type { DateRange } from '../../shared/types'
import { handler, HttpError, json } from '../_lib/http'
import { pathParam } from '../_lib/params'
import { requireAdmin } from '../_lib/session'
import { getStorage, type Storage } from '../_lib/storage'

export const DEFAULT_DAYS = 30

/** Rango de la query (`from`, `to`) o, si no viene, los últimos 30 días. */
export function readRange(request: Request, now = new Date()): DateRange {
  const params = new URL(request.url).searchParams
  if (!params.has('from') && !params.has('to')) return lastDays(DEFAULT_DAYS, now)
  const range = dateRangeSchema.safeParse({ from: params.get('from'), to: params.get('to') })
  if (!range.success) throw new HttpError(400, 'invalid_range')
  return range.data
}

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
