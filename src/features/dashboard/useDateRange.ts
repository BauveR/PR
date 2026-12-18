import { lastDays } from '@shared/dates'
import { dateRangeSchema } from '@shared/schemas'
import type { DateRange } from '@shared/types'
import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

export const DEFAULT_DAYS = 30

/** Rango de fechas guardado en la URL (`?from=&to=`), para poder compartir la vista filtrada. */
export function useDateRange() {
  const [params, setParams] = useSearchParams()
  const from = params.get('from')
  const to = params.get('to')
  const range = useMemo<DateRange>(() => {
    const parsed = dateRangeSchema.safeParse({ from, to })
    return parsed.success ? parsed.data : lastDays(DEFAULT_DAYS)
  }, [from, to])
  const setRange = useCallback((next: DateRange) => setParams(next, { replace: true }), [setParams])
  return { range, setRange }
}
