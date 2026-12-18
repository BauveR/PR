import type { ClientStats } from '@shared/stats'
import { UNKNOWN_COUNTRY } from '@shared/stats'
import { useContent, useLocale } from '@/content/useContent'
import { countryName, plural } from '@/lib/format'
import { BreakdownChart } from './BreakdownChart'
import { ClicksByDayChart } from './ClicksByDayChart'
import { RankingList } from './RankingList'

const TOP = 8

/** Gráficas, repartos y rankings del periodo. */
export function DashboardPanels({ stats }: { stats: ClientStats }) {
  const t = useContent().dashboard
  const locale = useLocale()
  const clicks = (n: number) => plural(t.rankings.clicks, n, locale)
  const country = (code: string) => (code === UNKNOWN_COUNTRY ? t.unknownCountry : countryName(code, locale))

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="lg:col-span-2">
        <ClicksByDayChart data={stats.clicksByDay} />
      </div>
      <RankingList title={t.rankings.news} empty={t.rankings.empty} items={stats.links.slice(0, TOP).map((l) => ({
        key: l.id,
        label: <a href={l.url} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">{l.title}</a>,
        detail: l.outlet,
        clicks: l.clicks,
        clicksLabel: clicks(l.clicks),
      }))} />
      <RankingList title={t.rankings.outlets} empty={t.rankings.empty} items={stats.outlets.slice(0, TOP).map((o) => ({
        key: o.outlet,
        label: o.outlet,
        detail: plural(t.rankings.newsCount, o.news, locale),
        clicks: o.clicks,
        clicksLabel: clicks(o.clicks),
      }))} />
      <BreakdownChart title={t.charts.devices} header={t.charts.device}
        rows={stats.devices.map((d) => ({ key: d.device, label: t.devices[d.device], clicks: d.clicks }))} />
      <BreakdownChart title={t.charts.countries} header={t.charts.country}
        rows={stats.countries.slice(0, TOP).map((c) => ({ key: c.country, label: country(c.country), clicks: c.clicks }))} />
    </div>
  )
}
