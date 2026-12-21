import { makeClient } from '../../../src/test/factories'
import { createMemoryStorage } from '../storage/MemoryStorage'
import { clearDemo, seedDemo } from './seed'

describe('seed demo', () => {
  it('carga clientes, noticias y clics demo', async () => {
    const storage = createMemoryStorage()
    const result = await seedDemo(storage, new Date('2026-12-18T12:00:00.000Z'))
    const clients = await storage.listClients()
    expect(clients).toHaveLength(result.clients)
    const first = clients[0]
    if (!first) throw new Error('no clients')
    expect((await storage.listLinks(first.id)).length).toBeGreaterThan(0)
    expect((await storage.listClicks(first.id)).length).toBeGreaterThan(0)
  })

  it('es idempotente: repetirlo no duplica datos', async () => {
    const storage = createMemoryStorage()
    await seedDemo(storage)
    const { clients } = await seedDemo(storage)
    expect(await storage.listClients()).toHaveLength(clients)
  })

  it('nunca borra clientes reales', async () => {
    const storage = createMemoryStorage()
    const real = makeClient({ name: 'Cliente real' })
    await storage.saveClient(real)
    await seedDemo(storage)
    expect(await clearDemo(storage)).toBe(3)
    expect(await storage.listClients()).toEqual([real])
  })
})
