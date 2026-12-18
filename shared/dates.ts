/** Rango de días `YYYY-MM-DD`, ambos incluidos (estructural: evita un ciclo con schemas.ts). */
export interface DayRange {
  from: string
  to: string
}

const DAY_MS = 86_400_000
export const MAX_RANGE_DAYS = 366

/** Fecha `YYYY-MM-DD` (UTC) desplazada `days` días. */
export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
}

/** Días entre dos fechas, ambas incluidas. */
export function daysInRange({ from, to }: DayRange): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS) + 1
}

/** Todos los días del rango, para que la gráfica muestre también los días sin clics. */
export function eachDay(range: DayRange): string[] {
  return Array.from({ length: Math.max(daysInRange(range), 0) }, (_, i) => addDays(range.from, i))
}

/** Últimos `days` días hasta `now` (incluido), en UTC. */
export function lastDays(days: number, now = new Date()): DayRange {
  const to = now.toISOString().slice(0, 10)
  return { from: addDays(to, -(days - 1)), to }
}
