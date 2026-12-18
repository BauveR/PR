import { makeClient } from '../../../src/test/factories'
import { createMemoryStorage } from './MemoryStorage'
import { emptyDb } from './Storage'
import { describeStorageContract } from './storage.testkit'

describeStorageContract('MemoryStorage', () => createMemoryStorage())

describe('MemoryStorage', () => {
  it('arranca con los datos iniciales', async () => {
    const client = makeClient()
    const storage = createMemoryStorage({ ...emptyDb(), clients: [client] })
    expect(await storage.listClients()).toEqual([client])
  })

  it('devuelve copias: mutar un resultado no altera lo guardado', async () => {
    const storage = createMemoryStorage()
    const client = makeClient({ name: 'Original' })
    await storage.saveClient(client)
    const read = await storage.getClient(client.id)
    if (read) read.name = 'Mutado'
    expect((await storage.getClient(client.id))?.name).toBe('Original')
  })
})
