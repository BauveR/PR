import { makeClick, makeLink } from '../src/test/factories'
import { computeStats, UNKNOWN_COUNTRY } from './stats'

const range = { from: '2026-12-01', to: '2026-12-10' }
const a = makeLink({ id: 'link_a001', title: 'Noticia A', outlet: 'Diario' })
const b = makeLink({ id: 'link_b001', title: 'Noticia B', outlet: 'Revista' })
const c = makeLink({ id: 'link_c001', title: 'Noticia C', outlet: 'Diario' })
const at = (day: string) => `2026-12-${day}T10:00:00.000Z`
const clicks = [
  makeClick({ linkId: a.id, at: at('01'), device: 'mobile', country: 'ES' }),
  makeClick({ linkId: a.id, at: at('04'), device: 'mobile', country: 'ES' }),
  makeClick({ linkId: a.id, at: at('09'), device: 'desktop' }),
  makeClick({ linkId: b.id, at: at('10'), device: 'tablet', country: 'MX' }),
  makeClick({ linkId: b.id, at: at('10'), device: 'bot', country: 'US' }),
]
const stats = computeStats([a, b, c], clicks, range)

describe('computeStats', () => {
  it('calcula los KPIs sin contar bots', () => {
    expect(stats.totals).toEqual({ news: 3, clicks: 4, clicksLast7Days: 3 })
    expect(stats.botClicks).toBe(1)
    expect(stats.topLink).toMatchObject({ id: a.id, clicks: 3 })
  })

  it('incluye todos los días del rango, también los que no tienen clics', () => {
    expect(stats.clicksByDay).toHaveLength(10)
    expect(stats.clicksByDay[0]).toEqual({ date: '2026-12-01', clicks: 1 })
    expect(stats.clicksByDay[1]).toEqual({ date: '2026-12-02', clicks: 0 })
    expect(stats.clicksByDay.at(-1)).toEqual({ date: '2026-12-10', clicks: 1 })
  })

  it('ordena el ranking de noticias y de medios por clics', () => {
    expect(stats.links.map((l) => [l.id, l.clicks])).toEqual([[a.id, 3], [b.id, 1], [c.id, 0]])
    expect(stats.outlets).toEqual([{ outlet: 'Diario', news: 2, clicks: 3 }, { outlet: 'Revista', news: 1, clicks: 1 }])
  })

  it('reparte por dispositivo (siempre los tres) y por país, con país desconocido aparte', () => {
    expect(stats.devices).toEqual([{ device: 'mobile', clicks: 2 }, { device: 'desktop', clicks: 1 }, { device: 'tablet', clicks: 1 }])
    expect(stats.countries).toEqual([{ country: 'ES', clicks: 2 }, { country: UNKNOWN_COUNTRY, clicks: 1 }, { country: 'MX', clicks: 1 }])
  })

  it('sin clics no hay noticia destacada', () => {
    const empty = computeStats([a], [], range)
    expect(empty.topLink).toBeNull()
    expect(empty.totals).toEqual({ news: 1, clicks: 0, clicksLast7Days: 0 })
  })
})
