import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { makeClient } from '../../../src/test/factories'
import { createJsonStorage } from './JsonStorage'
import { describeStorageContract } from './storage.testkit'

let dir: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'pr-storage-'))
})
afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

describeStorageContract('JsonStorage', () => createJsonStorage(join(dir, 'db.json')))

describe('JsonStorage', () => {
  it('sin archivo empieza vacío y lo crea (con carpetas) al escribir', async () => {
    const file = join(dir, 'nested', 'db.json')
    const storage = createJsonStorage(file)
    expect(await storage.listClients()).toEqual([])
    await storage.saveClient(makeClient())
    expect(JSON.parse(await readFile(file, 'utf8')).clients).toHaveLength(1)
  })

  it('comparte datos entre instancias (seed y servidor de desarrollo)', async () => {
    const file = join(dir, 'db.json')
    const client = makeClient()
    await createJsonStorage(file).saveClient(client)
    expect(await createJsonStorage(file).getClient(client.id)).toEqual(client)
  })

  it('completa colecciones que falten en un archivo antiguo', async () => {
    const file = join(dir, 'db.json')
    await writeFile(file, JSON.stringify({ clients: [] }))
    expect(await createJsonStorage(file).listDeliveries()).toEqual([])
  })

  it('propaga el error si el archivo está corrupto', async () => {
    const file = join(dir, 'db.json')
    await writeFile(file, '{ no es json')
    await expect(createJsonStorage(file).listClients()).rejects.toThrow(SyntaxError)
  })
})
