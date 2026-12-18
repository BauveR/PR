import { makeClient } from '../../src/test/factories'
import { adminCookie, makeRequest, stubAuthEnv } from '../_lib/request.testkit'
import { createFailingStorage } from '../_lib/storage/failingStorage.testkit'
import { createMemoryStorage } from '../_lib/storage/MemoryStorage'
import { createClientHandlers } from './[id]'

const client = makeClient({ logoUrl: 'https://cdn.example/logo.png' })
const setup = async () => {
  const storage = createMemoryStorage()
  await storage.saveClient(client)
  return { storage, ...createClientHandlers(() => storage), cookie: await adminCookie() }
}
const update = { name: 'Acme Global', brandColor: '#000000', reportEmail: 'nuevo@acme.example' }

describe('/api/clients/[id]', () => {
  beforeEach(stubAuthEnv)

  it('exige sesión de administrador', async () => {
    const { GET, PUT } = await setup()
    expect((await GET(makeRequest('GET', `/api/clients/${client.id}`))).status).toBe(401)
    expect((await PUT(makeRequest('PUT', `/api/clients/${client.id}`, { body: update }))).status).toBe(401)
  })

  it('devuelve el cliente o 404 si no existe', async () => {
    const { GET, cookie } = await setup()
    expect(await (await GET(makeRequest('GET', `/api/clients/${client.id}`, { cookie }))).json()).toEqual(client)
    expect((await GET(makeRequest('GET', '/api/clients/noexiste', { cookie }))).status).toBe(404)
  })

  it('edita los campos permitidos y conserva id, demo y versión del token', async () => {
    const { PUT, storage, cookie } = await setup()
    const body = { ...update, id: 'hackeado', demo: true, reportTokenVersion: 99 }
    const res = await PUT(makeRequest('PUT', `/api/clients/${client.id}`, { body, cookie }))
    expect(res.status).toBe(200)
    const saved = await storage.getClient(client.id)
    expect(saved).toMatchObject({ ...update, id: client.id, demo: false, reportTokenVersion: 1 })
    expect(saved).not.toHaveProperty('logoUrl')
  })

  it('valida la entrada y responde 404 al editar un cliente inexistente', async () => {
    const { PUT, cookie } = await setup()
    expect((await PUT(makeRequest('PUT', `/api/clients/${client.id}`, { body: { name: '' }, cookie }))).status).toBe(400)
    expect((await PUT(makeRequest('PUT', '/api/clients/noexiste', { body: update, cookie }))).status).toBe(404)
  })

  it('si el storage falla responde 500 genérico', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { GET } = createClientHandlers(createFailingStorage)
    const res = await GET(makeRequest('GET', `/api/clients/${client.id}`, { cookie: await adminCookie() }))
    expect(res.status).toBe(500)
  })
})
