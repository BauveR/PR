import type { Client, NewsLink } from '@shared/types'
import { Link, useParams } from 'react-router'
import { ResourceStatus } from '@/components/ResourceStatus'
import { Heading } from '@/components/Heading'
import { useContent } from '@/content/useContent'
import { useApiResource } from '@/hooks/useApiResource'
import { fill } from '@/lib/format'
import { NewsBatchForm } from './NewsBatchForm'
import { NewsTable } from './NewsTable'

/** `/clients/:clientId/news`: añadir enlaces y ver las noticias del cliente. */
export function ClientNewsPage() {
  const { clientId = '' } = useParams()
  const t = useContent().news
  const client = useApiResource<Client>(`/api/clients/${clientId}`)
  const links = useApiResource<NewsLink[]>(`/api/links?clientId=${encodeURIComponent(clientId)}`)

  return (
    <div className="flex flex-col gap-8">
      <Link to="/" className="self-start text-sm font-medium text-accent underline-offset-4 hover:underline">
        {t.back}
      </Link>
      <ResourceStatus state={client.state} onRetry={client.reload}>
        {(c) => <Heading level={1}>{fill(t.title, { client: c.name })}</Heading>}
      </ResourceStatus>
      <NewsBatchForm clientId={clientId} onCreated={links.reload} />
      <ResourceStatus state={links.state} onRetry={links.reload}>
        {(list) => <NewsTable links={list} />}
      </ResourceStatus>
    </div>
  )
}
