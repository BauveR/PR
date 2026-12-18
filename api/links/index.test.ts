import { makeClient, makeLink } from '../../src/test/factories'
import type { MetadataFetcher } from '../_lib/metadata/MetadataFetcher'
import { adminCookie, makeRequest, stubAuthEnv } from '../_lib/request.testkit'
import { createFailingStorage } from '../_lib/storage/failingStorage.testkit'
import { createMemoryStorage } from '../_lib/storage/MemoryStorage'
import { createLinksHandlers } from './index'

const client = makeClient()
const fetcher: MetadataFetcher = { fetch: vi.fn(async () => ({ title: 'Noticia', outlet: 'Medio' })) }
const setup = async () => {
  const storage = createMemoryStorage()
  await storage.saveClient(client)
  return { storage, ...createLinksHandlers(() => storage, fetcher), cookie: await adminCookie() }
}

describe('/api/links', () => {
  beforeEach(stubAuthEnv)

  it('exige sesión de administrador', async () => {
    const { GET, POST } = await setup()
    expect((await GET(makeRequest('GET', `/api/links?clientId=${client.id}`))).status).toBe(401)
    expect((await POST(makeRequest('POST', '/api/links', { body: {} }))).status).toBe(401)
  })

  it('lista las noticias de un cliente', async () => {
    const { GET, storage, cookie } = await setup()
    const link = makeLink({ clientId: client.id })
    await storage.saveLink(link)
    const res = await GET(makeRequest('GET', `/api/links?clientId=${client.id}`, { cookie }))
    expect(await res.json()).toEqual([link])
  })

  it('valida clientId y responde 404 si el cliente no existe', async () => {
    const { GET, POST, cookie } = await setup()
    expect((await GET(makeRequest('GET', '/api/links?clientId=../x', { cookie }))).status).toBe(400)
    expect((await GET(makeRequest('GET', '/api/links?clientId=noexiste1', { cookie }))).status).toBe(404)
    const body = { clientId: 'noexiste1', urls: ['https://m.example/a'] }
    expect((await POST(makeRequest('POST', '/api/links', { body, cookie }))).status).toBe(404)
  })

  it('crea un lote sin duplicados y devuelve el estado de los metadatos', async () => {
    const { POST, storage, cookie } = await setup()
    const body = { clientId: client.id, urls: ['https://m.example/a', 'https://m.example/a', 'https://m.example/b'] }
    const res = await POST(makeRequest('POST', '/api/links', { body, cookie }))
    expect(res.status).toBe(201)
    const { created } = (await res.json()) as { created: { metadata: string }[] }
    expect(created.map((c) => c.metadata)).toEqual(['ok', 'ok'])
    expect(await storage.listLinks(client.id)).toHaveLength(2)
  })

  it('rechaza lotes inválidos (zod) y oculta los fallos del storage', async () => {
    const { POST, cookie } = await setup()
    expect((await POST(makeRequest('POST', '/api/links', { body: { clientId: client.id, urls: ['javascript:x'] }, cookie }))).status).toBe(400)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const failing = createLinksHandlers(createFailingStorage, fetcher)
    expect((await failing.GET(makeRequest('GET', `/api/links?clientId=${client.id}`, { cookie }))).status).toBe(500)
  })
})
