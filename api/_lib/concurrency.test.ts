import { mapWithConcurrency } from './concurrency'

describe('mapWithConcurrency', () => {
  it('mantiene el orden y no supera el límite de tareas simultáneas', async () => {
    let running = 0
    let peak = 0
    const result = await mapWithConcurrency([5, 1, 4, 2, 3], 2, async (n) => {
      peak = Math.max(peak, ++running)
      await new Promise((r) => setTimeout(r, n))
      running--
      return n * 10
    })
    expect(result).toEqual([50, 10, 40, 20, 30])
    expect(peak).toBe(2)
  })

  it('funciona con listas vacías', async () => {
    expect(await mapWithConcurrency([], 3, async (x) => x)).toEqual([])
  })
})
