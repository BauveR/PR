import type { ClickEvent, Client, NewsLink } from '../../../shared/types'
import { newId, newSlug } from '../ids'
import { countryWeights, demoClients, demoOutlets, deviceWeights, referrerWeights } from './demoCatalog'
import { randomInt, seededRandom, weighted, type Random } from './random'

const DAY = 86_400_000
export const DEMO_DAYS = 30

export interface DemoData {
  clients: Client[]
  links: NewsLink[]
  clicks: ClickEvent[]
}

const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Clics desde la publicación hasta `now`, más concentrados en los primeros días. */
function buildClicks(rnd: Random, link: NewsLink, published: number, now: number): ClickEvent[] {
  const count = randomInt(rnd, 15, 160)
  return Array.from({ length: count }, (): ClickEvent => {
    const offset = Math.min(now - published, -Math.log(1 - rnd()) * 3 * DAY)
    const referrer = weighted(rnd, referrerWeights)
    return {
      linkId: link.id,
      clientId: link.clientId,
      at: new Date(published + offset).toISOString(),
      device: weighted(rnd, deviceWeights),
      country: weighted(rnd, countryWeights),
      ...(referrer ? { referrer } : {}),
    }
  }).sort((a, b) => a.at.localeCompare(b.at))
}

/** Clientes, noticias y clics ficticios de los últimos 30 días, marcados como demo. */
export function buildDemoData(now: Date, rnd: Random = seededRandom(2026)): DemoData {
  const data: DemoData = { clients: [], links: [], clicks: [] }
  for (const entry of demoClients) {
    const client: Client = {
      id: newId(),
      name: entry.name,
      brandColor: entry.brandColor,
      reportEmail: `prensa@${slugify(entry.name)}.example`,
      demo: true,
      reportTokenVersion: 1,
      createdAt: now.toISOString(),
    }
    data.clients.push(client)
    for (const title of entry.headlines) {
      const outlet = demoOutlets[randomInt(rnd, 0, demoOutlets.length - 1)] ?? demoOutlets[0]
      const published = now.getTime() - randomInt(rnd, 1, DEMO_DAYS - 1) * DAY
      const link: NewsLink = {
        id: newId(),
        clientId: client.id,
        slug: newSlug(),
        url: `https://www.example.com/${slugify(outlet)}/${slugify(title)}`,
        title,
        outlet,
        publishedAt: new Date(published).toISOString(),
        utm: { source: slugify(outlet), campaign: entry.campaign },
        demo: true,
        createdAt: new Date(published).toISOString(),
      }
      data.links.push(link)
      data.clicks.push(...buildClicks(rnd, link, published, now.getTime()))
    }
  }
  return data
}
