import { randomInt, seededRandom, weighted } from './random'

describe('random', () => {
  it('es reproducible con la misma semilla', () => {
    const a = seededRandom(42)
    const b = seededRandom(42)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })

  it('randomInt respeta los límites', () => {
    const rnd = seededRandom(1)
    const values = Array.from({ length: 1000 }, () => randomInt(rnd, 3, 5))
    expect(Math.min(...values)).toBe(3)
    expect(Math.max(...values)).toBe(5)
  })

  it('weighted respeta aproximadamente los pesos', () => {
    const rnd = seededRandom(7)
    const picks = Array.from({ length: 2000 }, () => weighted(rnd, [['a', 9], ['b', 1]] as const))
    const share = picks.filter((p) => p === 'a').length / picks.length
    expect(share).toBeGreaterThan(0.85)
    expect(share).toBeLessThan(0.95)
  })

  it('weighted exige al menos una opción', () => {
    expect(() => weighted(seededRandom(1), [])).toThrow()
  })
})
