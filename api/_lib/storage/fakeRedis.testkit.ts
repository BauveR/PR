import type { RedisClient } from './RedisClient'

/** Redis en memoria para tests. Serializa como Upstash (JSON) para detectar fallos de forma. */
export function createFakeRedis(): RedisClient & { keys: () => string[] } {
  const store = new Map<string, unknown>()
  const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T
  const read = <T>(k: string, empty: T): T => (store.has(k) ? (store.get(k) as T) : empty)

  return {
    keys: () => [...store.keys()],
    get: async <T>(k: string) => (store.has(k) ? clone(store.get(k) as T) : null),
    set: async (k, v) => void store.set(k, clone(v)),
    mget: async <T extends unknown[]>(...ks: string[]) => ks.map((k) => (store.has(k) ? clone(store.get(k)) : null)) as T,
    del: async (...ks) => ks.filter((k) => store.delete(k)).length,
    hset: async (k, kv) => {
      store.set(k, { ...read(k, {}), ...clone(kv) })
      return Object.keys(kv).length
    },
    hget: async <T>(k: string, f: string) => clone(read<Record<string, T>>(k, {})[f] ?? null),
    hgetall: async <T extends Record<string, unknown>>(k: string) => (store.has(k) ? clone(store.get(k) as T) : null),
    hdel: async (k, ...fs) => {
      const hash = Object.entries(read<Record<string, unknown>>(k, {})).filter(([f]) => !fs.includes(f))
      store.set(k, Object.fromEntries(hash))
      return fs.length
    },
    sadd: async (k, ...ms) => {
      const set = new Set(read<unknown[]>(k, []))
      ms.forEach((m) => set.add(m))
      store.set(k, [...set])
      return ms.length
    },
    smembers: async <T extends unknown[]>(k: string) => clone(read<unknown[]>(k, [])) as T,
    rpush: async (k, ...els) => {
      const list = [...read<unknown[]>(k, []), ...clone(els)]
      store.set(k, list)
      return list.length
    },
    lrange: async <T>(k: string, start: number, end: number) =>
      clone(read<T[]>(k, []).slice(start, end === -1 ? undefined : end + 1)),
  }
}
