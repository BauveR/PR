import type { NewsLink, NewsLinkUpdate } from '@shared/types'
import { useNavigate, useParams } from 'react-router'
import { ResourceStatus } from '@/components/ResourceStatus'
import { Heading } from '@/components/Heading'
import { useContent } from '@/content/useContent'
import { useApiResource } from '@/hooks/useApiResource'
import { apiFetch } from '@/lib/api'
import { NewsLinkForm } from './NewsLinkForm'

/** `/clients/:clientId/news/:linkId/edit` */
export function NewsLinkEditPage() {
  const { clientId = '', linkId = '' } = useParams()
  const navigate = useNavigate()
  const t = useContent().news.edit
  const { state, reload } = useApiResource<NewsLink>(`/api/links/${encodeURIComponent(linkId)}`)
  const back = `/clients/${clientId}/news`

  const save = async (changes: NewsLinkUpdate) => {
    await apiFetch(`/api/links/${encodeURIComponent(linkId)}`, { method: 'PATCH', body: changes })
    await navigate(back)
  }

  return (
    <section aria-labelledby="news-edit-title" className="flex flex-col gap-6">
      <Heading level={1} id="news-edit-title">{t.title}</Heading>
      <ResourceStatus state={state} onRetry={reload}>
        {(link) => <NewsLinkForm link={link} onSubmit={save} onCancel={() => void navigate(back)} />}
      </ResourceStatus>
    </section>
  )
}
