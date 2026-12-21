import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { makeClient } from '../../../src/test/factories'
import { ServerConfigError } from '../env'
import { createStorage, getStorage } from './index'

describe('createStorage', () => {
  it('en local sin Upstash usa el archivo JSON', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'pr-factory-'))
    const file = join(dir, 'db.json')
    await createStorage({}, file).saveClient(makeClient())
    expect(JSON.parse(await readFile(file, 'utf8')).clients).toHaveLength(1)
    await rm(dir, { recursive: true, force: true })
  })

  it('con credenciales de Upstash crea el storage de Redis sin conectar todavía', () => {
    const env = { UPSTASH_REDIS_REST_URL: 'https://x.upstash.io', UPSTASH_REDIS_REST_TOKEN: 'tok' }
    expect(createStorage(env)).toHaveProperty('listClients')
  })

  it('en Vercel sin Upstash falla (el disco es de solo lectura)', () => {
    expect(() => createStorage({ VERCEL: '1' })).toThrow(ServerConfigError)
  })

  it('getStorage reutiliza la misma instancia', () => {
    expect(getStorage()).toBe(getStorage())
  })
})
