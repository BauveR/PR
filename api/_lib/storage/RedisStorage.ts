import type { ClickEvent, Client, NewsLink, ReportDelivery } from '../../../shared/types'
import type { RedisClient } from './RedisClient'
import { inRange, type Storage } from './Storage'

const key = {
  clients: 'pr:clients',
  link: (id: string) => `pr:link:${id}`,
  slug: (slug: string) => `pr:slug:${slug}`,
  clientLinks: (id: string) => `pr:client:${id}:links`,
  clicks: (id: string) => `pr:client:${id}:clicks`,
  deliveries: 'pr:deliveries',
}

const newest = (a: { createdAt?: string; at?: string }, b: { createdAt?: string; at?: string }) =>
  (b.createdAt ?? b.at ?? '').localeCompare(a.createdAt ?? a.at ?? '')

/** Storage sobre Upstash Redis (producción). */
export function createRedisStorage(redis: RedisClient): Storage {
  const getLink = (id: string) => redis.get<NewsLink>(key.link(id))

  const linksOf = async (clientId: string): Promise<NewsLink[]> => {
    const ids = await redis.smembers<string[]>(key.clientLinks(clientId))
    if (ids.length === 0) return []
    const links = await redis.mget<(NewsLink | null)[]>(...ids.map(key.link))
    return links.filter((l): l is NewsLink => l !== null)
  }

  const allDeliveries = () => redis.lrange<ReportDelivery>(key.deliveries, 0, -1)

  const listClients = async () =>
    Object.values((await redis.hgetall<Record<string, Client>>(key.clients)) ?? {}).sort((a, b) =>
      a.name.localeCompare(b.name),
    )

  return {
    listClients,
    getClient: (id) => redis.hget<Client>(key.clients, id),
    saveClient: async (client) => void (await redis.hset(key.clients, { [client.id]: client })),
    deleteClient: async (id) => {
      const links = await linksOf(id)
      const linkKeys = links.flatMap((l) => [key.link(l.id), key.slug(l.slug)])
      await redis.del(...linkKeys, key.clientLinks(id), key.clicks(id))
      await redis.hdel(key.clients, id)
      const kept = (await allDeliveries()).filter((d) => d.clientId !== id)
      await redis.del(key.deliveries)
      if (kept.length > 0) await redis.rpush(key.deliveries, ...kept)
    },

    listLinks: async (clientId) => (await linksOf(clientId)).sort(newest),
    getLink,
    getLinkBySlug: async (slug) => {
      const id = await redis.get<string>(key.slug(slug))
      return id ? getLink(id) : null
    },
    saveLink: async (link) => {
      const previous = await getLink(link.id)
      if (previous && previous.slug !== link.slug) await redis.del(key.slug(previous.slug))
      await redis.set(key.link(link.id), link)
      await redis.set(key.slug(link.slug), link.id)
      await redis.sadd(key.clientLinks(link.clientId), link.id)
    },

    addClick: async (click) => void (await redis.rpush(key.clicks(click.clientId), click)),
    addClicks: async (clicks) => {
      const byClient = Map.groupBy(clicks, (c) => c.clientId)
      for (const [clientId, list] of byClient) await redis.rpush(key.clicks(clientId), ...list)
    },
    listClicks: async (clientId, range) =>
      (await redis.lrange<ClickEvent>(key.clicks(clientId), 0, -1)).filter((c) => inRange(c.at, range)),

    addDelivery: async (d) => void (await redis.rpush(key.deliveries, d)),
    listDeliveries: async (clientId) =>
      (await allDeliveries()).filter((d) => !clientId || d.clientId === clientId).sort(newest),
  }
}
