import type { Client } from '@shared/types'
import { Link } from 'react-router'
import { ResourceStatus } from '@/components/ResourceStatus'
import { useContent } from '@/content/useContent'
import { useApiResource } from '@/hooks/useApiResource'
import { ClientList } from './ClientList'

export function ClientsPage() {
  const t = useContent().clients
  const { state, reload } = useApiResource<Client[]>('/api/clients')

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{t.title}</h1>
          <p className="mt-1 text-ink-muted dark:text-paper/80">{t.intro}</p>
        </div>
        <Link to="/clients/new" className="rounded-xl bg-accent px-4 py-2 font-semibold text-white">
          {t.newClient}
        </Link>
      </div>
      <ResourceStatus state={state} onRetry={reload}>
        {(clients) => (clients.length > 0 ? <ClientList clients={clients} /> : <p>{t.empty}</p>)}
      </ResourceStatus>
    </div>
  )
}
