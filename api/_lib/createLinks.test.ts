import { createLinks } from './createLinks'
import type { MetadataFetcher } from './metadata/MetadataFetcher'
import { createMemoryStorage } from './storage/MemoryStorage'

const fetcher: MetadataFetcher = {
  fetch: async (url) => {
    if (url.includes('falla')) throw new Error('timeout')
    return { title: 'Acme abre oficina', outlet: 'Diario del Puerto', publishedAt: '2026-12-01T10:00:00.000Z' }
  },
}

describe('createLinks', () => {
  it('crea noticias con metadatos, slug único y UTM opcional', async () => {
    const storage = createMemoryStorage()
    const [created] = await createLinks(storage, fetcher, {
      clientId: 'client_01',
      urls: ['https://diario.example/acme'],
      utmCampaign: 'lanzamiento',
    })
    expect(created?.metadata).toBe('ok')
    expect(created?.link).toMatchObject({
      clientId: 'client_01',
      title: 'Acme abre oficina',
      outlet: 'Diario del Puerto',
      utm: { source: 'diario-del-puerto', campaign: 'lanzamiento' },
      demo: false,
    })
    expect(await storage.getLinkBySlug(created?.link.slug ?? '')).toEqual(created?.link)
  })

  it('si los metadatos fallan guarda la noticia igualmente y la marca para revisar', async () => {
    const storage = createMemoryStorage()
    const [created] = await createLinks(storage, fetcher, { clientId: 'client_01', urls: ['https://www.medio.example/falla'] })
    expect(created?.metadata).toBe('failed')
    expect(created?.link).toMatchObject({ title: 'https://www.medio.example/falla', outlet: 'medio.example' })
    expect(created?.link).not.toHaveProperty('utm')
    expect(await storage.listLinks('client_01')).toHaveLength(1)
  })

  it('genera slugs distintos para cada noticia del lote', async () => {
    const urls = Array.from({ length: 20 }, (_, i) => `https://m.example/${i}`)
    const created = await createLinks(createMemoryStorage(), fetcher, { clientId: 'client_01', urls })
    expect(new Set(created.map((c) => c.link.slug)).size).toBe(20)
  })
})
