import type { PublicReport } from '@shared/stats'
import { Heading } from '@/components/Heading'
import { useContent, useLocale } from '@/content/useContent'
import { fill, formatDate } from '@/lib/format'

/** Cabecera del informe: marca del cliente, periodo y botón de imprimir (oculto al imprimir). */
export function ReportHeader({ report }: { report: PublicReport }) {
  const t = useContent().report
  const locale = useLocale()
  const { client, stats } = report
  const day = (d: string) => formatDate(`${d}T00:00:00.000Z`, locale)
  return (
    <header className="flex flex-col gap-6">
      <span aria-hidden="true" className="h-1.5 w-24 rounded-full" style={{ backgroundColor: client.brandColor }} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          {client.logoUrl && <img src={client.logoUrl} alt="" width={56} height={56} className="size-14 rounded-lg object-contain" />}
          <div>
            <Heading level={1}>{fill(t.title, { client: client.name })}</Heading>
            <p className="mt-1 text-ink-muted">{fill(t.period, { from: day(stats.range.from), to: day(stats.range.to) })}</p>
          </div>
        </div>
        <button type="button" onClick={() => window.print()}
          className="no-print rounded-control bg-action px-4 py-2 font-medium text-white">
          {t.print}
        </button>
      </div>
    </header>
  )
}
