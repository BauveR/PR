import { inRange, type Db, type Storage } from './Storage'

type Load = () => Promise<Db>
type Save = (db: Db) => Promise<void>

const byNewest = <T extends { createdAt?: string; at?: string }>(a: T, b: T) =>
  (b.createdAt ?? b.at ?? '').localeCompare(a.createdAt ?? a.at ?? '')

/** Storage sobre un documento único `Db`. Base común de Memory y JSON (DRY). */
export function createDocumentStorage(load: Load, save: Save): Storage {
  const mutate = async (fn: (db: Db) => void) => {
    const db = await load()
    fn(db)
    await save(db)
  }
  const upsert = <T extends { id: string }>(list: T[], item: T) => {
    const i = list.findIndex((x) => x.id === item.id)
    if (i >= 0) list[i] = item
    else list.push(item)
  }

  return {
    listClients: async () => (await load()).clients.sort((a, b) => a.name.localeCompare(b.name)),
    getClient: async (id) => (await load()).clients.find((c) => c.id === id) ?? null,
    saveClient: (client) => mutate((db) => upsert(db.clients, client)),
    deleteClient: (id) =>
      mutate((db) => {
        db.clients = db.clients.filter((c) => c.id !== id)
        db.links = db.links.filter((l) => l.clientId !== id)
        db.clicks = db.clicks.filter((c) => c.clientId !== id)
        db.deliveries = db.deliveries.filter((d) => d.clientId !== id)
      }),

    listLinks: async (clientId) => (await load()).links.filter((l) => l.clientId === clientId).sort(byNewest),
    getLink: async (id) => (await load()).links.find((l) => l.id === id) ?? null,
    getLinkBySlug: async (slug) => (await load()).links.find((l) => l.slug === slug) ?? null,
    saveLink: (link) => mutate((db) => upsert(db.links, link)),

    addClick: (click) => mutate((db) => void db.clicks.push(click)),
    addClicks: (clicks) => mutate((db) => void db.clicks.push(...clicks)),
    listClicks: async (clientId, range) =>
      (await load()).clicks.filter((c) => c.clientId === clientId && inRange(c.at, range)),

    addDelivery: (delivery) => mutate((db) => void db.deliveries.push(delivery)),
    listDeliveries: async (clientId) =>
      (await load()).deliveries.filter((d) => !clientId || d.clientId === clientId).sort(byNewest),
  }
}
