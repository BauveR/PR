import { clickEventSchema, clientSchema, newsLinkSchema, reportDeliverySchema } from './schemas'

const now = '2026-12-18T10:00:00.000Z'
const client = {
  id: 'client_01',
  name: 'Acme',
  brandColor: '#3355ff',
  reportEmail: 'prensa@acme.example',
  demo: false,
  reportTokenVersion: 1,
  createdAt: now,
}
const link = {
  id: 'link_0001',
  clientId: 'client_01',
  slug: 'aB3dE9xY',
  url: 'https://diario.example/noticia',
  title: 'Acme abre oficina',
  outlet: 'Diario Ejemplo',
  demo: false,
  createdAt: now,
}

describe('esquemas de entidades', () => {
  it('acepta un cliente válido y rechaza color o email incorrectos', () => {
    expect(clientSchema.safeParse(client).success).toBe(true)
    expect(clientSchema.safeParse({ ...client, brandColor: 'blue' }).success).toBe(false)
    expect(clientSchema.safeParse({ ...client, reportEmail: 'no-es-email' }).success).toBe(false)
  })

  it('limita la longitud del nombre del cliente', () => {
    expect(clientSchema.safeParse({ ...client, name: 'x'.repeat(121) }).success).toBe(false)
    expect(clientSchema.safeParse({ ...client, name: '   ' }).success).toBe(false)
  })

  it('solo admite URLs http/https en noticias y logos', () => {
    expect(newsLinkSchema.safeParse(link).success).toBe(true)
    for (const url of ['javascript:alert(1)', 'ftp://x.example/a', 'file:///etc/passwd']) {
      expect(newsLinkSchema.safeParse({ ...link, url }).success).toBe(false)
    }
    expect(clientSchema.safeParse({ ...client, logoUrl: 'data:image/png;base64,AA' }).success).toBe(false)
  })

  it('valida el formato del slug de seguimiento', () => {
    expect(newsLinkSchema.safeParse({ ...link, slug: '../etc' }).success).toBe(false)
  })

  it('valida clics sin datos personales', () => {
    const click = { linkId: 'link_0001', clientId: 'client_01', at: now, device: 'mobile', country: 'ES' }
    expect(clickEventSchema.safeParse(click).success).toBe(true)
    expect(clickEventSchema.safeParse({ ...click, device: 'smartwatch' }).success).toBe(false)
    expect(clickEventSchema.safeParse({ ...click, country: 'españa' }).success).toBe(false)
    expect(clickEventSchema.parse({ ...click, ip: '1.2.3.4' })).not.toHaveProperty('ip')
  })

  it('valida el estado de los envíos de reporte', () => {
    const delivery = { id: 'deliv_01', clientId: 'client_01', to: 'a@b.example', at: now, status: 'sent' }
    expect(reportDeliverySchema.safeParse(delivery).success).toBe(true)
    expect(reportDeliverySchema.safeParse({ ...delivery, status: 'queued' }).success).toBe(false)
  })
})
