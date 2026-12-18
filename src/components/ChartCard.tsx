import { useId, useState, type ReactNode } from 'react'
import { GlassPanel } from './GlassPanel'
import { Heading } from './Heading'

interface Props {
  title: string
  description?: string
  chart: ReactNode
  /** Alternativa en tabla: siempre disponible para lectores de pantalla, visible a demanda. */
  table: ReactNode
  showTableLabel: string
  hideTableLabel: string
}

export function ChartCard({ title, description, chart, table, showTableLabel, hideTableLabel }: Props) {
  const [showTable, setShowTable] = useState(false)
  const tableId = useId()
  return (
    <GlassPanel as="section" aria-label={title} data-reveal className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Heading level={2} look={3}>{title}</Heading>
          {description && <p className="text-sm text-ink-muted dark:text-paper/80">{description}</p>}
        </div>
        <button type="button" aria-expanded={showTable} aria-controls={tableId} onClick={() => setShowTable((v) => !v)}
          className="rounded-control px-2 py-1 text-sm font-medium text-accent underline-offset-4 hover:underline">
          {showTable ? hideTableLabel : showTableLabel}
        </button>
      </div>
      <div aria-hidden="true" className={showTable ? 'hidden' : 'h-64'}>{chart}</div>
      <div id={tableId} className={showTable ? '' : 'sr-only'}>{table}</div>
    </GlassPanel>
  )
}
