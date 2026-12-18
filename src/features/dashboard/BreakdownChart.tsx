import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '@/components/ChartCard'
import { useContent, useLocale } from '@/content/useContent'
import { formatNumber } from '@/lib/format'
import { axisTick, valueLabel } from './chartTheme'
import { ChartTooltip } from './ChartTooltip'
import { StatTable } from './StatTable'

interface Props {
  title: string
  header: string
  rows: { key: string; label: string; clicks: number }[]
}

/** Reparto por categoría (dispositivo, país) en barras horizontales de un solo color. */
export function BreakdownChart({ title, header, rows }: Props) {
  const t = useContent().dashboard.charts
  const locale = useLocale()
  const num = (n: number) => formatNumber(n, locale)
  return (
    <ChartCard
      title={title}
      showTableLabel={t.showTable}
      hideTableLabel={t.hideTable}
      chart={
        <ResponsiveContainer className="chart text-accent">
          <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 48, bottom: 0, left: 0 }} barCategoryGap={6}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="label" width={136} tick={axisTick} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: 'currentColor', fillOpacity: 0.08 }}
              content={(p) => <ChartTooltip {...p} formatLabel={(l) => l} formatValue={num} />} />
            <Bar dataKey="clicks" fill="currentColor" radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={false}>
              <LabelList dataKey="clicks" position="right" style={valueLabel} formatter={(v: unknown) => num(Number(v))} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      }
      table={
        <StatTable caption={title} headers={[header, t.clicks]}
          rows={rows.map((r) => ({ key: r.key, label: r.label, value: num(r.clicks) }))} />
      }
    />
  )
}
