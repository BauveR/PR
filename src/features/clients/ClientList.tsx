import type { Client } from '@shared/types'
import { Link } from 'react-router'
import { DemoBadge } from '@/components/DemoBadge'
import { useContent } from '@/content/useContent'
import { fill } from '@/lib/format'

/** Lista de clientes (sin efecto cristal: puede ser larga). */
export function ClientList({ clients }: { clients: Client[] }) {
  const t = useContent().clients
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {clients.map((client) => (
        <li key={client.id} className="flex items-start gap-3 rounded-2xl border border-ink/10 bg-white p-4 dark:border-paper/10 dark:bg-night">
          {client.logoUrl ? (
            <img src={client.logoUrl} alt="" width={40} height={40} className="size-10 rounded-lg object-contain" />
          ) : (
            <span aria-hidden="true" className="size-10 shrink-0 rounded-lg" style={{ backgroundColor: client.brandColor }} />
          )}
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-semibold">{client.name}</h2>
            <p className="truncate text-sm text-ink-muted dark:text-paper/75">{client.reportEmail}</p>
            {client.demo && (
              <p className="mt-1">
                <DemoBadge />
              </p>
            )}
          </div>
          <Link
            to={`/clients/${client.id}/news`}
            aria-label={fill(t.newsLabel, { name: client.name })}
            className="rounded-lg px-2 py-1 text-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            {t.news}
          </Link>
          <Link
            to={`/clients/${client.id}/edit`}
            aria-label={fill(t.editLabel, { name: client.name })}
            className="rounded-lg px-2 py-1 text-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            {t.edit}
          </Link>
        </li>
      ))}
    </ul>
  )
}
