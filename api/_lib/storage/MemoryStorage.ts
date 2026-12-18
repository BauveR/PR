import { createDocumentStorage } from './documentStorage'
import { emptyDb, type Db, type Storage } from './Storage'

/** Storage en memoria (tests y fallback). Devuelve copias para evitar mutaciones externas. */
export function createMemoryStorage(initial: Db = emptyDb()): Storage {
  let db = structuredClone(initial)
  return createDocumentStorage(
    async () => structuredClone(db),
    async (next) => {
      db = structuredClone(next)
    },
  )
}
