import { clickEventSchema, clientSchema, newsLinkSchema } from '../../../shared/schemas'
import { buildDemoData, DEMO_DAYS } from './buildDemoData'

const now = new Date('2026-12-18T12:00:00.000Z')
const data = buildDemoData(now)

describe('buildDemoData', () => {
  it('crea 3 clientes con noticias y clics, todo marcado como demo', () => {
    expect(data.clients).toHaveLength(3)
    expect(data.links.length).toBeGreaterThanOrEqual(12)
    expect(data.clicks.length).toBeGreaterThan(data.links.length * 15 - 1)
    expect([...data.clients, ...data.links].every((x) => x.demo)).toBe(true)
  })

  it('genera datos que cumplen los esquemas compartidos', () => {
    for (const c of data.clients) expect(clientSchema.parse(c)).toEqual(c)
    for (const l of data.links) expect(newsLinkSchema.parse(l)).toEqual(l)
    for (const c of data.clicks.slice(0, 200)) expect(clickEventSchema.parse(c)).toEqual(c)
  })

  it('sitúa los clics entre la publicación y ahora, dentro de los últimos 30 días', () => {
    const published = new Map(data.links.map((l) => [l.id, l.publishedAt ?? '']))
    const oldest = new Date(now.getTime() - DEMO_DAYS * 86_400_000).toISOString()
    for (const click of data.clicks) {
      expect(click.at >= (published.get(click.linkId) ?? '')).toBe(true)
      expect(click.at <= now.toISOString() && click.at >= oldest).toBe(true)
    }
  })

  it('usa destinos de example.com (dominio reservado) y emails .example', () => {
    expect(data.links.every((l) => l.url.startsWith('https://www.example.com/'))).toBe(true)
    expect(data.clients.every((c) => c.reportEmail.endsWith('.example'))).toBe(true)
  })

  it('reparte los clics entre dispositivos y países', () => {
    expect(new Set(data.clicks.map((c) => c.device)).size).toBeGreaterThanOrEqual(3)
    expect(new Set(data.clicks.map((c) => c.country)).size).toBeGreaterThanOrEqual(5)
  })
})
