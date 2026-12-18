import { adminCookie, makeRequest, stubAuthEnv } from '../_lib/request.testkit'
import { createFailingStorage } from '../_lib/storage/failingStorage.testkit'
import { createMemoryStorage } from '../_lib/storage/MemoryStorage'
import { createClientsHandlers } from './index'

const input = { name: 'Acme', brandColor: '#112233', reportEmail: 'prensa@acme.example' }

describe('/api/clients', () => {
  beforeEach(stubAuthEnv)

  it('exige sesión de administrador', async () => {
    const { GET, POST } = createClientsHandlers(() => createMemoryStorage())
    expect((await GET(makeRequest('GET', '/api/clients'))).status).toBe(401)
    expect((await POST(makeRequest('POST', '/api/clients', { body: input }))).status).toBe(401)
  })

  it('crea un cliente real (no demo) y lo lista', async () => {
    const storage = createMemoryStorage()
    const { GET, POST } = createClientsHandlers(() => storage)
    const cookie = await adminCookie()
    const res = await POST(makeRequest('POST', '/api/clients', { body: { ...input, demo: true }, cookie }))
    expect(res.status).toBe(201)
    const created = await res.json()
    expect(created).toMatchObject({ ...input, demo: false, reportTokenVersion: 1 })
    expect(await (await GET(makeRequest('GET', '/api/clients', { cookie }))).json()).toEqual([created])
  })

  it('rechaza datos inválidos indicando los campos', async () => {
    const { POST } = createClientsHandlers(() => createMemoryStorage())
    const body = { ...input, brandColor: 'rojo', logoUrl: 'javascript:alert(1)' }
    const res = await POST(makeRequest('POST', '/api/clients', { body, cookie: await adminCookie() }))
    expect(res.status).toBe(400)
    const { fields } = (await res.json()) as { fields: Record<string, string> }
    expect(Object.keys(fields).sort()).toEqual(['brandColor', 'logoUrl'])
  })

  it('si el storage falla responde 500 sin filtrar detalles', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { GET } = createClientsHandlers(createFailingStorage)
    const res = await GET(makeRequest('GET', '/api/clients', { cookie: await adminCookie() }))
    expect(res.status).toBe(500)
    expect(await res.text()).not.toMatch(/redis|token|ECONNREFUSED/)
  })
})
