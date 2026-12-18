import { addDays, daysInRange, eachDay, lastDays } from './dates'
import { dateRangeSchema } from './schemas'

describe('fechas', () => {
  it('suma días cruzando meses y años', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('cuenta y enumera los días del rango, ambos incluidos', () => {
    const range = { from: '2026-12-29', to: '2027-01-02' }
    expect(daysInRange(range)).toBe(5)
    expect(eachDay(range)).toEqual(['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'])
    expect(eachDay({ from: '2026-12-02', to: '2026-12-01' })).toEqual([])
  })

  it('lastDays termina hoy (UTC)', () => {
    expect(lastDays(30, new Date('2026-12-18T23:59:00.000Z'))).toEqual({ from: '2026-11-19', to: '2026-12-18' })
  })

  it('el rango de fechas no puede superar 366 días', () => {
    expect(dateRangeSchema.safeParse({ from: '2026-01-01', to: '2027-01-01' }).success).toBe(true)
    expect(dateRangeSchema.safeParse({ from: '2026-01-01', to: '2027-01-02' }).success).toBe(false)
  })
})
