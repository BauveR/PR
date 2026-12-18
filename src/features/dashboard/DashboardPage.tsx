import type { ClientStats } from '@shared/stats'
import type { Client } from '@shared/types'
import { useRef } from 'react'
import { Link, useParams } from 'react-router'
import { Heading } from '@/components/Heading'
import { ResourceStatus } from '@/components/ResourceStatus'
import { useScrollReveal } from '@/app/scroll/useScrollReveal'
import { useContent, useLocale } from '@/content/useContent'
import { useApiResource } from '@/hooks/useApiResource'
import { fill, plural } from '@/lib/format'
import { DashboardPanels } from './DashboardPanels'
import { DateRangeFilter } from './DateRangeFilter'
import { KpiGrid } from './KpiGrid'
import { ReportLinkPanel } from './ReportLinkPanel'
import { SendReportPanel } from './SendReportPanel'
import { useDateRange } from './useDateRange'

const linkClass = 'text-sm font-medium text-accent underline-offset-4 hover:underline'

/** `/clients/:clientId`: KPIs, gráficas y rankings del cliente en el periodo elegido. */
export function DashboardPage() {
  const { clientId = '' } = useParams()
  const t = useContent().dashboard
  const locale = useLocale()
  const { range, setRange } = useDateRange()
  const client = useApiResource<Client>(`/api/clients/${clientId}`)
  const stats = useApiResource<ClientStats>(`/api/stats/${clientId}?from=${range.from}&to=${range.to}`)
  const ref = useRef<HTMLDivElement>(null)
  useScrollReveal(ref, 'panel')

  return (
    <div ref={ref} className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/" className={linkClass}>{t.back}</Link>
        <Link to={`/clients/${clientId}/news`} className={linkClass}>{t.manageNews}</Link>
      </div>
      <ResourceStatus state={client.state} onRetry={client.reload}>
        {(c) => <Heading level={1}>{fill(t.title, { client: c.name })}</Heading>}
      </ResourceStatus>
      <DateRangeFilter key={`${range.from}_${range.to}`} range={range} onChange={setRange} />
      <ResourceStatus state={stats.state} onRetry={stats.reload}>
        {(s) => (
          <>
            <KpiGrid stats={s} />
            <DashboardPanels stats={s} />
            {s.botClicks > 0 && (
              <p className="text-sm text-ink-muted dark:text-paper/80">{plural(t.bots, s.botClicks, locale)}</p>
            )}
          </>
        )}
      </ResourceStatus>
      <div className="grid gap-4 lg:grid-cols-2">
        <ReportLinkPanel clientId={clientId} range={range} />
        {client.state.status === 'ready' && (
          <SendReportPanel key={client.state.data.id} clientId={clientId} defaultTo={client.state.data.reportEmail} range={range} />
        )}
      </div>
    </div>
  )
}
