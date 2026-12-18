import type { PublicReport } from '@shared/stats'
import { useParams, useSearchParams } from 'react-router'
import { Heading } from '@/components/Heading'
import { useContent, useLocale } from '@/content/useContent'
import { DashboardPanels } from '@/features/dashboard/DashboardPanels'
import { KpiGrid } from '@/features/dashboard/KpiGrid'
import { useApiResource } from '@/hooks/useApiResource'
import { useLightDocument } from '@/hooks/useLightDocument'
import { fill, formatDate, plural } from '@/lib/format'
import { ReportHeader } from './ReportHeader'

/** Ruta de la API del reporte: token y periodo salen tal cual de la URL pública. */
function reportApiPath(clientId: string, params: URLSearchParams): string {
  const query = new URLSearchParams({ token: params.get('token') ?? '' })
  for (const key of ['from', 'to'] as const) {
    const value = params.get(key)
    if (value) query.set(key, value)
  }
  return `/api/reports/${encodeURIComponent(clientId)}?${query.toString()}`
}

/** `/report/:clientId?token=`: informe público del cliente, sobrio y listo para imprimir. */
export function ReportPage() {
  useLightDocument()
  const { clientId = '' } = useParams()
  const [params] = useSearchParams()
  const t = useContent()
  const locale = useLocale()
  const { state } = useApiResource<PublicReport>(reportApiPath(clientId, params))

  return (
    <main id="main" className="report-page mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10">
      {state.status === 'loading' && <p role="status" className="py-8 text-ink-muted">{t.common.loading}</p>}
      {state.status === 'error' && (
        <div role="alert" className="mx-auto max-w-md py-16 text-center">
          <Heading level={1} look={2}>{t.report.invalid.title}</Heading>
          <p className="mt-3 text-ink-muted">{t.report.invalid.body}</p>
        </div>
      )}
      {state.status === 'ready' && (
        <>
          <ReportHeader report={state.data} />
          <KpiGrid stats={state.data.stats} />
          <DashboardPanels stats={state.data.stats} />
          <footer className="flex flex-col gap-1 text-sm text-ink-muted">
            {state.data.stats.botClicks > 0 && <p>{plural(t.dashboard.bots, state.data.stats.botClicks, locale)}</p>}
            <p>{fill(t.report.generated, { date: formatDate(new Date().toISOString(), locale) })}</p>
          </footer>
        </>
      )}
    </main>
  )
}
