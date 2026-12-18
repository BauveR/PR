/** Subconjunto de comandos de @upstash/redis que usa RedisStorage (facilita el fake de tests). */
export interface RedisClient {
  get<T>(key: string): Promise<T | null>
  set<T>(key: string, value: T): Promise<unknown>
  mget<T extends unknown[]>(...keys: string[]): Promise<T>
  del(...keys: string[]): Promise<number>
  hset<T>(key: string, kv: Record<string, T>): Promise<number>
  hget<T>(key: string, field: string): Promise<T | null>
  hgetall<T extends Record<string, unknown>>(key: string): Promise<T | null>
  hdel(key: string, ...fields: string[]): Promise<number>
  sadd<T>(key: string, member: T, ...members: T[]): Promise<number>
  smembers<T extends unknown[] = string[]>(key: string): Promise<T>
  rpush<T>(key: string, ...elements: T[]): Promise<number>
  lrange<T = string>(key: string, start: number, end: number): Promise<T[]>
}
