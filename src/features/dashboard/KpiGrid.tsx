import type { ClientStats } from '@shared/stats'
import { KpiCard } from '@/components/KpiCard'
import { useContent, useLocale } from '@/content/useContent'
import { formatNumber, plural } from '@/lib/format'

/** Los cuatro indicadores clave del periodo. */
export function KpiGrid({ stats }: { stats: ClientStats }) {
  const t = useContent().dashboard.kpis
  const locale = useLocale()
  const n = (value: number) => formatNumber(value, locale)
  const top = stats.topLink
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard label={t.news} value={n(stats.totals.news)} />
      <KpiCard label={t.clicks} value={n(stats.totals.clicks)} />
      <KpiCard label={t.last7} value={n(stats.totals.clicksLast7Days)} />
      <KpiCard
        label={t.top}
        value={<span className="line-clamp-3 text-xl leading-snug">{top ? top.title : t.none}</span>}
        detail={top ? plural(t.topDetail, top.clicks, locale, { clicks: n(top.clicks), outlet: top.outlet }) : undefined}
      />
    </div>
  )
}
