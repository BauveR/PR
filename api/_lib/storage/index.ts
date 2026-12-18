import { resolve } from 'node:path'
import { Redis } from '@upstash/redis'
import { isVercel, readUpstashEnv, ServerConfigError } from '../env'
import { createJsonStorage } from './JsonStorage'
import type { RedisClient } from './RedisClient'
import { createRedisStorage } from './RedisStorage'
import type { Storage } from './Storage'

export type { Storage } from './Storage'

export const DEFAULT_DATA_FILE = resolve(process.cwd(), '.data/db.json')

/** Redis si hay credenciales de Upstash; si no, JSON local. En Vercel, Redis es obligatorio. */
export function createStorage(env = process.env, dataFile = DEFAULT_DATA_FILE): Storage {
  const upstash = readUpstashEnv(env)
  if (upstash) {
    const client: RedisClient = new Redis(upstash)
    return createRedisStorage(client)
  }
  if (isVercel(env)) throw new ServerConfigError()
  return createJsonStorage(dataFile)
}

let instance: Storage | undefined

/** Instancia compartida entre invocaciones de la misma función. */
export function getStorage(): Storage {
  instance ??= createStorage()
  return instance
}
