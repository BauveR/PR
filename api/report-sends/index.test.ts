import { makeClient } from '../../src/test/factories'
import { createFakeMailer } from '../_lib/mail/FakeMailer'
import { MailError, type ReportMailer } from '../_lib/mail/ReportMailer'
import { adminCookie, makeRequest, stubAuthEnv, TEST_ENV } from '../_lib/request.testkit'
import { verifyReportToken } from '../_lib/reportToken'
import { createFailingStorage } from '../_lib/storage/failingStorage.testkit'
import { createMemoryStorage } from '../_lib/storage/MemoryStorage'
import { createReportSendHandlers } from './index'

const client = makeClient({ id: 'client_a1', name: 'Acme', reportEmail: 'prensa@acme.example', reportTokenVersion: 1 })
const setup = async (mailer: ReportMailer = createFakeMailer()) => {
  const storage = createMemoryStorage()
  await storage.saveClient(client)
  return { storage, mailer, ...createReportSendHandlers(() => storage, () => mailer), cookie: await adminCookie() }
}
const send = (cookie: string, body: unknown) => makeRequest('POST', '/api/report-sends', { cookie, body })

describe('/api/report-sends', () => {
  beforeEach(stubAuthEnv)

  it('exige sesión, datos válidos y cliente existente', async () => {
    const { POST, cookie } = await setup()
    expect((await POST(send('', { clientId: client.id }))).status).toBe(401)
    expect((await POST(send(cookie, { clientId: client.id, to: 'no-es-email' }))).status).toBe(400)
    expect((await POST(send(cookie, { clientId: 'noexiste1' }))).status).toBe(404)
  })

  it('envía al contacto del cliente un enlace firmado del periodo y registra el envío', async () => {
    const mailer = createFakeMailer()
    const { storage, POST, cookie } = await setup(mailer)
    const range = { from: '2026-12-01', to: '2026-12-10' }
    const res = await POST(send(cookie, { clientId: client.id, range, locale: 'en' }))
    expect(res.status).toBe(201)
    expect(await res.json()).toMatchObject({ clientId: client.id, to: 'prensa@acme.example', status: 'simulated' })
    expect(await storage.listDeliveries(client.id)).toHaveLength(1)
    const sent = mailer.outbox[0]
    expect(sent?.subject).toMatch(/^Acme report/)
    const url = new URL(/https:\/\/pr\.example\/report\/[^\s]+/.exec(sent?.text ?? '')?.[0] ?? 'https://x')
    expect(url.searchParams.get('from')).toBe('2026-12-01')
    expect(verifyReportToken(TEST_ENV.REPORT_TOKEN_SECRET, client, url.searchParams.get('token') ?? '')).toBe(true)
  })

  it('admite otro destinatario y si el proveedor falla lo registra y responde 502', async () => {
    const failing: ReportMailer = { send: () => Promise.reject(new MailError('provider_422')) }
    const { storage, POST, cookie } = await setup(failing)
    const res = await POST(send(cookie, { clientId: client.id, to: 'otra@acme.example' }))
    expect(res.status).toBe(502)
    expect(await res.json()).toEqual({ error: 'send_failed' })
    expect(await storage.listDeliveries(client.id)).toEqual([expect.objectContaining({ to: 'otra@acme.example', status: 'failed', error: 'provider_422' })])
  })

  it('otros errores acaban en un 500 genérico', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { POST } = createReportSendHandlers(createFailingStorage, createFakeMailer)
    expect((await POST(send(await adminCookie(), { clientId: client.id }))).status).toBe(500)
  })
})
