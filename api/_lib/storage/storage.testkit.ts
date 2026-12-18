import { makeClick, makeClient, makeDelivery, makeLink } from '../../../src/test/factories'
import type { Storage } from './Storage'

/** Contrato que toda implementación de Storage debe cumplir. */
export function describeStorageContract(name: string, create: () => Promise<Storage> | Storage) {
  describe(`${name} (contrato Storage)`, () => {
    let storage: Storage
    beforeEach(async () => {
      storage = await create()
    })

    it('guarda, actualiza y lista clientes por nombre', async () => {
      const b = makeClient({ name: 'Beta' })
      await storage.saveClient(b)
      await storage.saveClient(makeClient({ name: 'Alfa' }))
      await storage.saveClient({ ...b, name: 'Zeta' })
      expect((await storage.listClients()).map((c) => c.name)).toEqual(['Alfa', 'Zeta'])
      expect(await storage.getClient(b.id)).toMatchObject({ name: 'Zeta' })
      expect(await storage.getClient('client_none')).toBeNull()
    })

    it('busca noticias por cliente, id y slug, de la más nueva a la más antigua', async () => {
      const old = makeLink({ clientId: 'c1aaaa', createdAt: '2026-12-01T00:00:00.000Z' })
      const recent = makeLink({ clientId: 'c1aaaa', createdAt: '2026-12-10T00:00:00.000Z' })
      await storage.saveLink(old)
      await storage.saveLink(recent)
      await storage.saveLink(makeLink({ clientId: 'c2bbbb' }))
      expect((await storage.listLinks('c1aaaa')).map((l) => l.id)).toEqual([recent.id, old.id])
      expect(await storage.getLink(old.id)).toEqual(old)
      expect(await storage.getLinkBySlug(recent.slug)).toEqual(recent)
      expect(await storage.getLinkBySlug('noexiste')).toBeNull()
    })

    it('filtra clics por cliente y rango de días inclusivo', async () => {
      for (const at of ['2026-11-30T23:59:59.000Z', '2026-12-01T00:00:00.000Z', '2026-12-05T23:59:59.000Z']) {
        await storage.addClick(makeClick({ clientId: 'c1aaaa', at }))
      }
      await storage.addClicks([makeClick({ clientId: 'c2bbbb' }), makeClick({ clientId: 'c1aaaa' })])
      expect(await storage.listClicks('c2bbbb')).toHaveLength(1)
      expect(await storage.listClicks('c1aaaa')).toHaveLength(4)
      const range = { from: '2026-12-01', to: '2026-12-05' }
      expect((await storage.listClicks('c1aaaa', range)).map((c) => c.at.slice(0, 10))).toEqual(['2026-12-01', '2026-12-05'])
    })

    it('lista envíos de todos o de un cliente, los más recientes primero', async () => {
      const first = makeDelivery({ clientId: 'c1aaaa', at: '2026-12-01T00:00:00.000Z' })
      const last = makeDelivery({ clientId: 'c1aaaa', at: '2026-12-02T00:00:00.000Z' })
      await storage.addDelivery(first)
      await storage.addDelivery(last)
      await storage.addDelivery(makeDelivery({ clientId: 'c2bbbb' }))
      expect((await storage.listDeliveries('c1aaaa')).map((d) => d.id)).toEqual([last.id, first.id])
      expect(await storage.listDeliveries()).toHaveLength(3)
    })

    it('al borrar un cliente borra en cascada sus datos', async () => {
      const client = makeClient()
      await storage.saveClient(client)
      await storage.saveLink(makeLink({ clientId: client.id }))
      await storage.addClick(makeClick({ clientId: client.id }))
      await storage.addDelivery(makeDelivery({ clientId: client.id }))
      await storage.deleteClient(client.id)
      expect(await storage.getClient(client.id)).toBeNull()
      expect(await storage.listLinks(client.id)).toEqual([])
      expect(await storage.listClicks(client.id)).toEqual([])
      expect(await storage.listDeliveries(client.id)).toEqual([])
    })
  })
}
