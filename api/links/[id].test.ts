import { makeLink } from '../../src/test/factories'
import { adminCookie, makeRequest, stubAuthEnv } from '../_lib/request.testkit'
import { createFailingStorage } from '../_lib/storage/failingStorage.testkit'
import { createMemoryStorage } from '../_lib/storage/MemoryStorage'
import { createLinkHandlers } from './[id]'

const link = makeLink({ outlet: 'Diario', utm: { source: 'diario', campaign: 'otono' } })
const setup = async () => {
  const storage = createMemoryStorage()
  await storage.saveLink(link)
  return { storage, ...createLinkHandlers(() => storage), cookie: await adminCookie() }
}
const patch = async (body: unknown) => {
  const { PATCH, storage, cookie } = await setup()
  const res = await PATCH(makeRequest('PATCH', `/api/links/${link.id}`, { body, cookie }))
  return { res, saved: await storage.getLink(link.id) }
}

describe('/api/links/[id]', () => {
  beforeEach(stubAuthEnv)

  it('exige sesión, devuelve la noticia o 404', async () => {
    const { GET, cookie } = await setup()
    expect((await GET(makeRequest('GET', `/api/links/${link.id}`))).status).toBe(401)
    expect(await (await GET(makeRequest('GET', `/api/links/${link.id}`, { cookie }))).json()).toEqual(link)
    expect((await GET(makeRequest('GET', '/api/links/noexiste1', { cookie }))).status).toBe(404)
  })

  it('corrige los datos a mano sin tocar url, slug ni cliente', async () => {
    const body = { title: 'Título corregido', outlet: 'Gaceta Económica', url: 'https://malicioso.example', slug: 'otro1234' }
    const { res, saved } = await patch(body)
    expect(res.status).toBe(200)
    expect(saved).toMatchObject({ title: 'Título corregido', url: link.url, slug: link.slug, clientId: link.clientId })
    expect(saved?.utm).toEqual({ source: 'gaceta-economica', campaign: 'otono' })
  })

  it('cambia o quita la campaña UTM', async () => {
    expect((await patch({ utmCampaign: 'invierno' })).saved?.utm).toEqual({ source: 'diario', campaign: 'invierno' })
    expect((await patch({ utmCampaign: null })).saved).not.toHaveProperty('utm')
  })

  it('valida la entrada (zod) y oculta los fallos del storage', async () => {
    expect((await patch({ imageUrl: 'javascript:alert(1)' })).res.status).toBe(400)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { PATCH } = createLinkHandlers(createFailingStorage)
    const res = await PATCH(makeRequest('PATCH', `/api/links/${link.id}`, { body: { title: 'x' }, cookie: await adminCookie() }))
    expect(res.status).toBe(500)
  })
})
