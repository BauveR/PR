import { addDays, eachDay } from './dates'
import type { ClickEvent, DateRange, NewsLink } from './types'

export const UNKNOWN_COUNTRY = 'ZZ'
type HumanDevice = 'mobile' | 'tablet' | 'desktop'
const DEVICES: HumanDevice[] = ['mobile', 'desktop', 'tablet']

export interface LinkStat {
  id: string
  title: string
  outlet: string
  url: string
  clicks: number
}

export interface ClientStats {
  range: DateRange
  totals: { news: number; clicks: number; clicksLast7Days: number }
  topLink: LinkStat | null
  clicksByDay: { date: string; clicks: number }[]
  links: LinkStat[]
  outlets: { outlet: string; news: number; clicks: number }[]
  devices: { device: HumanDevice; clicks: number }[]
  countries: { country: string; clicks: number }[]
  /** Clics de bots y vistas previas: se descartan de todas las cifras. */
  botClicks: number
}

const countBy = <T>(items: T[], key: (item: T) => string) => {
  const map = new Map<string, number>()
  for (const item of items) map.set(key(item), (map.get(key(item)) ?? 0) + 1)
  return map
}
const byClicks = <T extends { clicks: number }>(a: T, b: T) => b.clicks - a.clicks

/** Estadísticas de un cliente en un rango (clics ya filtrados por rango y cliente). */
export function computeStats(links: NewsLink[], clicks: ClickEvent[], range: DateRange): ClientStats {
  const human = clicks.filter((c) => c.device !== 'bot')
  const perLink = countBy(human, (c) => c.linkId)
  const perDay = countBy(human, (c) => c.at.slice(0, 10))
  const weekStart = addDays(range.to, -6)

  const linkStats: LinkStat[] = links
    .map(({ id, title, outlet, url }) => ({ id, title, outlet, url, clicks: perLink.get(id) ?? 0 }))
    .sort(byClicks)

  const outlets = new Map<string, { outlet: string; news: number; clicks: number }>()
  for (const l of linkStats) {
    const entry = outlets.get(l.outlet) ?? { outlet: l.outlet, news: 0, clicks: 0 }
    outlets.set(l.outlet, { ...entry, news: entry.news + 1, clicks: entry.clicks + l.clicks })
  }

  const devices = countBy(human, (c) => c.device)
  const countries = countBy(human, (c) => c.country ?? UNKNOWN_COUNTRY)
  const top = linkStats[0]

  return {
    range,
    totals: {
      news: links.length,
      clicks: human.length,
      clicksLast7Days: human.filter((c) => c.at.slice(0, 10) >= weekStart).length,
    },
    topLink: top && top.clicks > 0 ? top : null,
    clicksByDay: eachDay(range).map((date) => ({ date, clicks: perDay.get(date) ?? 0 })),
    links: linkStats,
    outlets: [...outlets.values()].sort(byClicks),
    devices: DEVICES.map((device) => ({ device, clicks: devices.get(device) ?? 0 })),
    countries: [...countries].map(([country, n]) => ({ country, clicks: n })).sort(byClicks),
    botClicks: clicks.length - human.length,
  }
}

/** Lo que ve el cliente en su reporte público: sin email, ids internos ni slugs de seguimiento. */
export interface PublicReport {
  client: { name: string; logoUrl?: string; brandColor: string }
  stats: ClientStats
}
