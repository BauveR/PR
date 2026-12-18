import { hmac, safeEqual } from './crypto'

describe('crypto', () => {
  it('hmac es determinista y depende de la clave', () => {
    expect(hmac('k1', 'dato')).toBe(hmac('k1', 'dato'))
    expect(hmac('k1', 'dato')).not.toBe(hmac('k2', 'dato'))
    expect(hmac('k1', 'dato')).toMatch(/^[A-Za-z0-9_-]+$/)
  })

  it('safeEqual compara también cadenas de distinta longitud', () => {
    expect(safeEqual('abc', 'abc')).toBe(true)
    expect(safeEqual('abc', 'abd')).toBe(false)
    expect(safeEqual('abc', 'abcdef')).toBe(false)
  })
})
