import { createOgMetadataFetcher } from './MetadataFetcher'

describe('createOgMetadataFetcher', () => {
  it('descarga la página con safeGet y extrae los metadatos de la URL final', async () => {
    const get = vi.fn().mockResolvedValue({ url: 'https://medio.example/final', body: '<title>Hola</title>' })
    const meta = await createOgMetadataFetcher(get).fetch('https://medio.example/corta')
    expect(get).toHaveBeenCalledWith('https://medio.example/corta')
    expect(meta).toEqual({ title: 'Hola', outlet: 'medio.example' })
  })
})
