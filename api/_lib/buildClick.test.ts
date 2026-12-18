import { makeLink } from '../../src/test/factories'
import { buildClick } from './buildClick'

const link = makeLink({ id: 'link_1234', clientId: 'client_01' })
const req = (headers: Record<string, string>) => new Request('https://pr.example/r/abc', { headers })
const now = new Date('2026-12-18T10:00:00.000Z')

describe('buildClick', () => {
  it('guarda solo fecha, dominio de referencia, país y dispositivo', () => {
    const click = buildClick(link, req({
      'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Mobile/15E148',
      referer: 'https://www.linkedin.com/feed/update/urn:li:activity:123?trk=persona@correo.example',
      'x-vercel-ip-country': 'es',
      'x-forwarded-for': '203.0.113.7',
      'x-real-ip': '203.0.113.7',
    }), now)
    expect(click).toEqual({ linkId: 'link_1234', clientId: 'client_01', at: now.toISOString(), device: 'mobile', referrer: 'www.linkedin.com', country: 'ES' })
    expect(JSON.stringify(click)).not.toMatch(/203\.0\.113|correo|iPhone|urn/)
  })

  it('ignora referrer y país con formatos no válidos', () => {
    const click = buildClick(link, req({ 'user-agent': 'Mozilla/5.0 (Windows NT 10.0)', referer: 'android-app://com.x', 'x-vercel-ip-country': 'XX1' }), now)
    expect(click).not.toHaveProperty('referrer')
    expect(click).not.toHaveProperty('country')
    expect(click.device).toBe('desktop')
  })
})
