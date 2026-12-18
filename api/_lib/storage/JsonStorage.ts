import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { createDocumentStorage } from './documentStorage'
import { emptyDb, type Db, type Storage } from './Storage'

/**
 * Storage en un archivo JSON para desarrollo local (`.data/db.json`, ignorado por git).
 * Lee en cada operación para compartir datos entre el seed y el servidor de desarrollo.
 */
export function createJsonStorage(filePath: string): Storage {
  const load = async (): Promise<Db> => {
    try {
      return { ...emptyDb(), ...(JSON.parse(await readFile(filePath, 'utf8')) as Partial<Db>) }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return emptyDb()
      throw error
    }
  }
  const save = async (db: Db): Promise<void> => {
    await mkdir(dirname(filePath), { recursive: true })
    const tmp = `${filePath}.tmp`
    await writeFile(tmp, JSON.stringify(db, null, 2), 'utf8')
    await rename(tmp, filePath) // escritura atómica
  }
  return createDocumentStorage(load, save)
}
