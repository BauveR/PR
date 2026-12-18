import { lastDays } from '../../shared/dates'
import { dateRangeSchema } from '../../shared/schemas'
import type { DateRange } from '../../shared/types'
import { HttpError } from './http'

export const DEFAULT_DAYS = 30

/** Rango de la query (`from`, `to`) o, si no viene, los últimos 30 días. */
export function readRange(request: Request, now = new Date()): DateRange {
  const params = new URL(request.url).searchParams
  if (!params.has('from') && !params.has('to')) return lastDays(DEFAULT_DAYS, now)
  const range = dateRangeSchema.safeParse({ from: params.get('from'), to: params.get('to') })
  if (!range.success) throw new HttpError(400, 'invalid_range')
  return range.data
}
