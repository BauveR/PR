import type { Storage } from './Storage'

/** Storage cuyo servicio externo está caído: todas las operaciones fallan. */
export function createFailingStorage(): Storage {
  return new Proxy({} as Storage, {
    get: () => () => Promise.reject(new Error('ECONNREFUSED redis.internal:6379 token=xyz')),
  })
}
