import { makeClick, makeClient, makeLink } from '../../src/test/factories'
import { makeRequest, stubAuthEnv, TEST_ENV } from '../_lib/request.testkit'
import { createReportToken } from '../_lib/reportToken'
import { createMemoryStorage } from '../_lib/storage/MemoryStorage'
import { createReportHandlers } from './[clientId]'

const client = makeClient({ id: 'client_a1', reportTokenVersion: 1, reportEmail: 'prensa@acme.example', logoUrl: 'https://cdn.example/l.png' })
const other = makeClient({ id: 'client_b1', reportTokenVersion: 1 })
const setup = async () => {
  const storage = createMemoryStorage()
  await storage.saveClient(client)
  await storage.saveClient(other)
  const link = makeLink({ clientId: client.id })
  await storage.saveLink(link)
  await storage.addClicks([makeClick({ clientId: client.id, linkId: link.id, at: '2026-12-05T10:00:00.000Z' })])
  return createReportHandlers(() => storage)
}
const token = (c = client) => createReportToken(TEST_ENV.REPORT_TOKEN_SECRET, c).token
const url = (id: string, t: string, q = '&from=2026-12-01&to=2026-12-10') => `/api/reports/${id}?token=${encodeURIComponent(t)}${q}`

describe('/api/reports/[clientId] (público)', () => {
  beforeEach(stubAuthEnv)

  it('con un token válido devuelve el informe sin datos internos y sin indexar', async () => {
    const { GET } = await setup()
    const res = await GET(makeRequest('GET', url(client.id, token())))
    expect(res.status).toBe(200)
    expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow')
    expect(res.headers.get('cache-control')).toContain('no-store')
    const body = (await res.json()) as { client: object; stats: { totals: { clicks: number }; links: object[] } }
    expect(body.client).toEqual({ name: client.name, brandColor: client.brandColor, logoUrl: client.logoUrl })
    expect(body.stats.totals.clicks).toBe(1)
    expect(JSON.stringify(body)).not.toMatch(/prensa@acme|reportTokenVersion|"slug"/)
  })

  it('responde 404 sin token, con token ajeno, revocado o de cliente inexistente', async () => {
    const { GET } = await setup()
    for (const path of [
      `/api/reports/${client.id}`,
      url(client.id, token(other)),
      url(client.id, token({ ...client, reportTokenVersion: 0 })),
      url('noexiste1', token()),
    ]) {
      expect((await GET(makeRequest('GET', path))).status).toBe(404)
    }
  })

  it('valida el periodo', async () => {
    const { GET } = await setup()
    expect((await GET(makeRequest('GET', url(client.id, token(), '&from=2026-12-10&to=2026-12-01')))).status).toBe(400)
  })
})
