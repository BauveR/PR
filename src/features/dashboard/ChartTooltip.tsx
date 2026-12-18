interface Props {
  active?: boolean
  label?: string | number
  payload?: readonly { value?: unknown }[]
  formatLabel: (label: string) => string
  formatValue: (value: number) => string
}

/** Tooltip de las gráficas: textos con tintas de texto, nunca con el color de la serie. */
export function ChartTooltip({ active, label, payload, formatLabel, formatValue }: Props) {
  const value = payload?.[0]?.value
  if (!active || typeof value !== 'number') return null
  return (
    <div className="rounded-control border border-ink/10 bg-white px-3 py-2 text-sm shadow-lg dark:border-paper/15 dark:bg-night">
      <p className="text-ink-muted dark:text-paper/80">{formatLabel(String(label))}</p>
      <p className="font-semibold tabular-nums text-ink dark:text-paper">{formatValue(value)}</p>
    </div>
  )
}
