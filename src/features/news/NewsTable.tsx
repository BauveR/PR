import type { NewsLink } from '@shared/types'
import { Link } from 'react-router'
import { CopyButton } from '@/components/CopyButton'
import { DataTable, type Column } from '@/components/DataTable'
import { DemoBadge } from '@/components/DemoBadge'
import { useContent, useLocale } from '@/content/useContent'
import { fill, formatDate } from '@/lib/format'

export const trackingUrl = (slug: string) => `${window.location.origin}/r/${slug}`

/** Noticias del cliente con su enlace de seguimiento. Los datos extraídos se muestran siempre como texto. */
export function NewsTable({ links }: { links: NewsLink[] }) {
  const t = useContent().news.list
  const locale = useLocale()
  if (links.length === 0) return <p>{t.empty}</p>

  const columns: Column<NewsLink>[] = [
    {
      key: 'title',
      header: t.columns.title,
      render: (l) => (
        <div className="flex flex-col gap-1">
          <a href={l.url} target="_blank" rel="noopener noreferrer" className="font-medium underline-offset-4 hover:underline">
            {`${l.title} `}
            <span className="sr-only">{t.newTab}</span>
          </a>
          {l.utm && <span className="text-xs text-ink-muted dark:text-paper/75">{fill(t.utm, { campaign: l.utm.campaign })}</span>}
          {l.demo && <span><DemoBadge /></span>}
        </div>
      ),
    },
    { key: 'outlet', header: t.columns.outlet, render: (l) => l.outlet },
    { key: 'date', header: t.columns.date, render: (l) => (l.publishedAt ? formatDate(l.publishedAt, locale) : t.noDate) },
    {
      key: 'tracking',
      header: t.columns.tracking,
      render: (l) => (
        <div className="flex flex-col items-start gap-1">
          <code className="text-xs">{`/r/${l.slug}`}</code>
          <CopyButton text={trackingUrl(l.slug)} label={t.copy} copiedMessage={t.copied}
            accessibleLabel={fill(t.copyLabel, { title: l.title })} />
        </div>
      ),
    },
    {
      key: 'actions',
      header: t.columns.actions,
      srOnlyHeader: true,
      render: (l) => (
        <Link to={`/clients/${l.clientId}/news/${l.id}/edit`} aria-label={fill(t.editLabel, { title: l.title })}
          className="font-medium text-accent underline-offset-4 hover:underline">
          {t.edit}
        </Link>
      ),
    },
  ]
  return <DataTable caption={t.caption} columns={columns} rows={links} rowKey={(l) => l.id} />
}
