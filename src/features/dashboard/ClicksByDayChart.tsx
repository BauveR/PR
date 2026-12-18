import type { ClientStats } from '@shared/stats'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from '@/components/ChartCard'
import { useContent, useLocale } from '@/content/useContent'
import { formatNumber, formatShortDate } from '@/lib/format'
import { axisTick } from './chartTheme'
import { ChartTooltip } from './ChartTooltip'
import { StatTable } from './StatTable'

/** Evolución diaria de clics: una sola serie, línea de 2px sobre un área suave. */
export function ClicksByDayChart({ data }: { data: ClientStats['clicksByDay'] }) {
  const t = useContent().dashboard.charts
  const locale = useLocale()
  const day = (d: string) => formatShortDate(d, locale)
  const num = (n: number) => formatNumber(n, locale)
  return (
    <ChartCard
      title={t.byDay}
      showTableLabel={t.showTable}
      hideTableLabel={t.hideTable}
      chart={
        <ResponsiveContainer className="chart text-accent">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="date" tickFormatter={day} tick={axisTick} tickLine={false} axisLine={false} minTickGap={24} />
            <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} width={48} />
            <Tooltip cursor={{ stroke: 'currentColor', strokeOpacity: 0.4 }}
              content={(p) => <ChartTooltip {...p} formatLabel={day} formatValue={num} />} />
            <Area type="monotone" dataKey="clicks" stroke="currentColor" strokeWidth={2} fill="currentColor"
              fillOpacity={0.12} activeDot={{ r: 4, strokeWidth: 2 }} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      }
      table={
        <StatTable caption={t.byDay} headers={[t.date, t.clicks]}
          rows={data.map((d) => ({ key: d.date, label: day(d.date), value: num(d.clicks) }))} />
      }
    />
  )
}
