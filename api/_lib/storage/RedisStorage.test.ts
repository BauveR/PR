import { makeClient, makeLink } from '../../../src/test/factories'
import { createFakeRedis } from './fakeRedis.testkit'
import { createRedisStorage } from './RedisStorage'
import { describeStorageContract } from './storage.testkit'

describeStorageContract('RedisStorage', () => createRedisStorage(createFakeRedis()))

describe('RedisStorage', () => {
  it('al cambiar el slug de una noticia, el slug anterior deja de resolver', async () => {
    const storage = createRedisStorage(createFakeRedis())
    const link = makeLink({ slug: 'antiguo1' })
    await storage.saveLink(link)
    await storage.saveLink({ ...link, slug: 'nuevo123' })
    expect(await storage.getLinkBySlug('antiguo1')).toBeNull()
    expect(await storage.getLinkBySlug('nuevo123')).toMatchObject({ id: link.id })
  })

  it('al borrar un cliente no deja claves huérfanas de sus noticias', async () => {
    const redis = createFakeRedis()
    const storage = createRedisStorage(redis)
    const client = makeClient()
    await storage.saveClient(client)
    await storage.saveLink(makeLink({ clientId: client.id, slug: 'huerfano1' }))
    await storage.deleteClient(client.id)
    expect(redis.keys().filter((k) => !['pr:clients', 'pr:deliveries'].includes(k))).toEqual([])
    expect(await storage.getLinkBySlug('huerfano1')).toBeNull()
  })

  it('usa un prefijo propio para no chocar con otras claves de la base', async () => {
    const redis = createFakeRedis()
    await createRedisStorage(redis).saveLink(makeLink())
    expect(redis.keys().every((k) => k.startsWith('pr:'))).toBe(true)
  })
})
