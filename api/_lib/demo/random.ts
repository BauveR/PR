/** Generador pseudoaleatorio con semilla (mulberry32): datos demo reproducibles. */
export type Random = () => number

export function seededRandom(seed: number): Random {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Entero en [min, max], ambos incluidos. */
export const randomInt = (rnd: Random, min: number, max: number): number => min + Math.floor(rnd() * (max - min + 1))

/** Elige un valor según pesos relativos: `[['ES', 70], ['MX', 10]]`. */
export function weighted<T>(rnd: Random, options: readonly (readonly [T, number])[]): T {
  const total = options.reduce((sum, [, w]) => sum + w, 0)
  let r = rnd() * total
  for (const [value, w] of options) {
    r -= w
    if (r < 0) return value
  }
  const last = options.at(-1)
  if (!last) throw new Error('weighted() needs at least one option')
  return last[0]
}
