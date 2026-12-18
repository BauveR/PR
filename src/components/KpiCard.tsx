import type { ReactNode } from 'react'
import { GlassPanel } from './GlassPanel'

interface Props {
  label: string
  value: ReactNode
  detail?: ReactNode
}

/** Indicador clave: etiqueta pequeña y cifra grande en Newsreader. `data-reveal` para su aparición. */
export function KpiCard({ label, value, detail }: Props) {
  return (
    <GlassPanel data-reveal>
      <dl className="flex flex-col gap-1">
        <dt className="text-sm font-medium text-ink-muted dark:text-paper/80">{label}</dt>
        <dd className="font-display text-4xl font-semibold leading-none tabular-nums">{value}</dd>
        {detail && <dd className="mt-1 text-sm text-ink-muted dark:text-paper/80">{detail}</dd>}
      </dl>
    </GlassPanel>
  )
}
