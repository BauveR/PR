import { makeClient } from '../../src/test/factories'
import { adminCookie, makeRequest, stubAuthEnv, TEST_ENV } from '../_lib/request.testkit'
import { verifyReportToken } from '../_lib/reportToken'
import { createMemoryStorage } from '../_lib/storage/MemoryStorage'
import { createReportLinkHandlers } from './[clientId]'

const client = makeClient({ id: 'client_a1', reportTokenVersion: 1 })
const url = `/api/report-links/${client.id}`
const setup = async () => {
  const storage = createMemoryStorage()
  await storage.saveClient(client)
  return { storage, ...createReportLinkHandlers(() => storage), cookie: await adminCookie() }
}
const tokenOf = (path: string) => new URL(path, 'https://x').searchParams.get('token') ?? ''

describe('/api/report-links/[clientId]', () => {
  beforeEach(stubAuthEnv)

  it('exige sesión, mismo origen y cliente existente', async () => {
    const { POST, DELETE, cookie } = await setup()
    expect((await POST(makeRequest('POST', url, { body: {} }))).status).toBe(401)
    expect((await DELETE(makeRequest('DELETE', url, { cookie, origin: 'https://evil.example' }))).status).toBe(403)
    expect((await POST(makeRequest('POST', '/api/report-links/noexiste1', { cookie, body: {} }))).status).toBe(404)
    expect((await POST(makeRequest('POST', url, { cookie, body: { days: 999 } }))).status).toBe(400)
  })

  it('crea un enlace firmado y DELETE lo revoca', async () => {
    const { storage, POST, DELETE, cookie } = await setup()
    const res = await POST(makeRequest('POST', url, { cookie, body: { days: 7 } }))
    expect(res.status).toBe(201)
    const { path } = (await res.json()) as { path: string }
    expect(path).toMatch(/^\/report\/client_a1\?token=/)
    expect(verifyReportToken(TEST_ENV.REPORT_TOKEN_SECRET, client, tokenOf(path))).toBe(true)
    expect((await DELETE(makeRequest('DELETE', url, { cookie }))).status).toBe(204)
    const revoked = await storage.getClient(client.id)
    expect(revoked?.reportTokenVersion).toBe(2)
    expect(verifyReportToken(TEST_ENV.REPORT_TOKEN_SECRET, revoked ?? client, tokenOf(path))).toBe(false)
  })
})
