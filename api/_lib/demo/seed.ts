import type { Storage } from '../storage/Storage'
import { buildDemoData } from './buildDemoData'

/** Borra solo los clientes demo (y en cascada sus datos). Nunca toca datos reales. */
export async function clearDemo(storage: Storage): Promise<number> {
  const demo = (await storage.listClients()).filter((c) => c.demo)
  for (const client of demo) await storage.deleteClient(client.id)
  return demo.length
}

/** Regenera los datos demo: idempotente, no duplica al repetirse. */
export async function seedDemo(storage: Storage, now = new Date()) {
  await clearDemo(storage)
  const data = buildDemoData(now)
  for (const client of data.clients) await storage.saveClient(client)
  for (const link of data.links) await storage.saveLink(link)
  await storage.addClicks(data.clicks)
  return { clients: data.clients.length, links: data.links.length, clicks: data.clicks.length }
}
