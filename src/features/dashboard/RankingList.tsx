import type { ReactNode } from 'react'
import { GlassPanel } from '@/components/GlassPanel'
import { Heading } from '@/components/Heading'

interface Props {
  title: string
  empty: string
  items: { key: string; label: ReactNode; detail: string; clicks: number; clicksLabel: string }[]
}

/** Ranking real (lista ordenada) con una barra proporcional al líder. */
export function RankingList({ title, empty, items }: Props) {
  const max = Math.max(...items.map((i) => i.clicks), 0)
  return (
    <GlassPanel as="section" aria-label={title} data-reveal className="flex flex-col gap-4">
      <Heading level={2} look={3}>{title}</Heading>
      {max === 0 ? (
        <p className="text-ink-muted dark:text-paper/80">{empty}</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {items.map((item, index) => (
            <li key={item.key} className="grid grid-cols-[1.5rem_1fr_auto] items-baseline gap-x-2">
              <span className="font-display text-lg text-ink-muted tabular-nums dark:text-paper/70">{index + 1}</span>
              <div className="min-w-0">
                <p className="truncate font-medium">{item.label}</p>
                <p className="truncate text-sm text-ink-muted dark:text-paper/75">{item.detail}</p>
              </div>
              <span className="text-sm font-semibold tabular-nums">{item.clicksLabel}</span>
              <span aria-hidden="true" className="col-start-2 col-end-4 mt-1 h-1 rounded-full bg-ink/10 dark:bg-paper/15">
                <span className="block h-full rounded-full bg-accent" style={{ width: `${(item.clicks / max) * 100}%` }} />
              </span>
            </li>
          ))}
        </ol>
      )}
    </GlassPanel>
  )
}
