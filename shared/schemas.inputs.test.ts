import {
  clientInputSchema,
  dateRangeSchema,
  loginInputSchema,
  MAX_LINKS_PER_BATCH,
  metadataRequestSchema,
  newsBatchInputSchema,
} from './schemas'
import { sendReportInputSchema } from './reportSchemas'

describe('esquemas de entrada', () => {
  it('el formulario de cliente ignora campos internos', () => {
    const input = { name: 'Acme', brandColor: '#000000', reportEmail: 'a@b.example', demo: true, id: 'hack' }
    expect(clientInputSchema.parse(input)).toEqual({ name: 'Acme', brandColor: '#000000', reportEmail: 'a@b.example' })
  })

  it(`acepta entre 1 y ${MAX_LINKS_PER_BATCH} enlaces por lote`, () => {
    const base = { clientId: 'client_01' }
    const urls = (n: number) => Array.from({ length: n }, (_, i) => `https://m.example/${i}`)
    expect(newsBatchInputSchema.safeParse({ ...base, urls: urls(1) }).success).toBe(true)
    expect(newsBatchInputSchema.safeParse({ ...base, urls: [] }).success).toBe(false)
    expect(newsBatchInputSchema.safeParse({ ...base, urls: urls(MAX_LINKS_PER_BATCH + 1) }).success).toBe(false)
  })

  it('metadata solo acepta URLs http/https de longitud razonable', () => {
    expect(metadataRequestSchema.safeParse({ url: 'https://m.example/a' }).success).toBe(true)
    expect(metadataRequestSchema.safeParse({ url: 'gopher://m.example' }).success).toBe(false)
    expect(metadataRequestSchema.safeParse({ url: `https://m.example/${'a'.repeat(2048)}` }).success).toBe(false)
  })

  it('login exige contraseña con longitud acotada', () => {
    expect(loginInputSchema.safeParse({ password: '' }).success).toBe(false)
    expect(loginInputSchema.safeParse({ password: 'x'.repeat(201) }).success).toBe(false)
  })

  it('el envío de reporte acepta destinatario opcional', () => {
    expect(sendReportInputSchema.safeParse({ clientId: 'client_01' }).success).toBe(true)
    expect(sendReportInputSchema.safeParse({ clientId: 'client_01', to: 'x' }).success).toBe(false)
    expect(sendReportInputSchema.safeParse({ clientId: 'client_01', range: { from: '2026-12-01', to: '2026-12-10' }, locale: 'ca' }).success).toBe(true)
    expect(sendReportInputSchema.safeParse({ clientId: 'client_01', locale: 'fr' }).success).toBe(false)
  })

  it('el rango de fechas exige from <= to', () => {
    expect(dateRangeSchema.safeParse({ from: '2026-12-01', to: '2026-12-18' }).success).toBe(true)
    expect(dateRangeSchema.safeParse({ from: '2026-12-18', to: '2026-12-01' }).success).toBe(false)
    expect(dateRangeSchema.safeParse({ from: '18/12/2026', to: '2026-12-18' }).success).toBe(false)
  })
})
