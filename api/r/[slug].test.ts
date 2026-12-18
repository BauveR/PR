import { makeLink } from '../../src/test/factories'
import { makeRequest } from '../_lib/request.testkit'
import { createMemoryStorage } from '../_lib/storage/MemoryStorage'
import type { Storage } from '../_lib/storage/Storage'
import { createRedirectHandlers } from './[slug]'

const link = makeLink({ clientId: 'client_01', slug: 'Ab3dE9xY', url: 'https://diario.example/n?id=1', utm: { source: 'diario', campaign: 'verano' } })
const setup = async () => {
  const storage = createMemoryStorage()
  await storage.saveLink(link)
  return { storage, ...createRedirectHandlers(() => storage) }
}

describe('/r/[slug]', () => {
  it('redirige con 302 al destino guardado (con UTM), sin caché ni indexación, y registra el clic', async () => {
    const { GET, storage } = await setup()
    const res = await GET(makeRequest('GET', `/r/${link.slug}`))
    expect(res.status).toBe(302)
    expect(res.headers.get('location')).toBe('https://diario.example/n?id=1&utm_source=diario&utm_campaign=verano')
    expect(res.headers.get('cache-control')).toBe('no-store')
    expect(res.headers.get('x-robots-tag')).toContain('noindex')
    expect(await storage.listClicks('client_01')).toHaveLength(1)
  })

  it('no es un redireccionador abierto: ignora cualquier destino recibido por parámetro', async () => {
    const { GET } = await setup()
    const res = await GET(makeRequest('GET', `/api/r/${link.slug}?slug=${link.slug}&url=https://malicioso.example&to=//malicioso.example`))
    expect(res.headers.get('location')).toMatch(/^https:\/\/diario\.example\//)
  })

  it('responde 404 a slugs inexistentes o con formato inválido, sin registrar clics', async () => {
    const { GET, storage } = await setup()
    for (const slug of ['NoExiste1', '..%2F..%2Fetc', 'a', 'https:%2F%2Fmalicioso.example']) {
      expect((await GET(makeRequest('GET', `/r/${slug}`))).status).toBe(404)
    }
    expect(await storage.listClicks('client_01')).toHaveLength(0)
  })

  it('si falla el registro del clic, el lector llega igualmente a la noticia', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { storage } = await setup()
    const broken: Storage = { ...storage, addClick: () => Promise.reject(new Error('redis caído')) }
    const res = await createRedirectHandlers(() => broken).GET(makeRequest('GET', `/r/${link.slug}`))
    expect(res.status).toBe(302)
  })

  it('HEAD redirige sin contar como clic', async () => {
    const { HEAD, storage } = await setup()
    expect((await HEAD(makeRequest('HEAD', `/r/${link.slug}`))).status).toBe(302)
    expect(await storage.listClicks('client_01')).toHaveLength(0)
  })

  it('no redirige a destinos con protocolos peligrosos aunque estuvieran guardados', async () => {
    const storage = createMemoryStorage()
    await storage.saveLink({ ...link, url: 'javascript:alert(1)', utm: undefined } as never)
    expect((await createRedirectHandlers(() => storage).GET(makeRequest('GET', `/r/${link.slug}`))).status).toBe(404)
  })
})
