import { makeClick, makeClient, makeLink } from '../../src/test/factories'
import { adminCookie, makeRequest, stubAuthEnv } from '../_lib/request.testkit'
import { createFailingStorage } from '../_lib/storage/failingStorage.testkit'
import { createMemoryStorage } from '../_lib/storage/MemoryStorage'
import { readRange } from '../_lib/range'
import { createStatsHandlers } from './[clientId]'

const client = makeClient()
const link = makeLink({ clientId: client.id })
const setup = async () => {
  const storage = createMemoryStorage()
  await storage.saveClient(client)
  await storage.saveLink(link)
  await storage.addClicks([
    makeClick({ clientId: client.id, linkId: link.id, at: '2026-12-05T10:00:00.000Z' }),
    makeClick({ clientId: client.id, linkId: link.id, at: '2026-11-01T10:00:00.000Z' }),
  ])
  return { ...createStatsHandlers(() => storage), cookie: await adminCookie() }
}
const url = (q = '') => `/api/stats/${client.id}${q}`

describe('/api/stats/[clientId]', () => {
  beforeEach(stubAuthEnv)

  it('exige sesión y responde 404 si el cliente no existe', async () => {
    const { GET, cookie } = await setup()
    expect((await GET(makeRequest('GET', url()))).status).toBe(401)
    expect((await GET(makeRequest('GET', '/api/stats/noexiste1', { cookie }))).status).toBe(404)
  })

  it('devuelve las estadísticas del rango pedido', async () => {
    const { GET, cookie } = await setup()
    const res = await GET(makeRequest('GET', url('?from=2026-12-01&to=2026-12-10'), { cookie }))
    const stats = (await res.json()) as { range: unknown; totals: { clicks: number }; clicksByDay: unknown[] }
    expect(stats.range).toEqual({ from: '2026-12-01', to: '2026-12-10' })
    expect(stats.totals.clicks).toBe(1)
    expect(stats.clicksByDay).toHaveLength(10)
  })

  it('valida el rango (formato, orden y máximo de 366 días)', async () => {
    const { GET, cookie } = await setup()
    for (const q of ['?from=2026-12-10&to=2026-12-01', '?from=ayer&to=hoy', '?from=2020-01-01&to=2026-12-01', '?from=2026-12-01']) {
      expect((await GET(makeRequest('GET', url(q), { cookie }))).status).toBe(400)
    }
  })

  it('sin rango usa los últimos 30 días', () => {
    expect(readRange(makeRequest('GET', url()), new Date('2026-12-18T12:00:00.000Z'))).toEqual({ from: '2026-11-19', to: '2026-12-18' })
  })

  it('oculta los fallos del storage tras un 500 genérico', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { GET } = createStatsHandlers(createFailingStorage)
    expect((await GET(makeRequest('GET', url(), { cookie: await adminCookie() }))).status).toBe(500)
  })
})
