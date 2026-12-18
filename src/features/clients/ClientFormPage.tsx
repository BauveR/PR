import type { Client, ClientInput } from '@shared/types'
import { useNavigate, useParams } from 'react-router'
import { GlassPanel } from '@/components/GlassPanel'
import { ResourceStatus } from '@/components/ResourceStatus'
import { Heading } from '@/components/Heading'
import { useContent } from '@/content/useContent'
import { useApiResource } from '@/hooks/useApiResource'
import { apiFetch } from '@/lib/api'
import { ClientForm } from './ClientForm'

const toInput = ({ name, reportEmail, brandColor, logoUrl }: Client): ClientInput => ({
  name,
  reportEmail,
  brandColor,
  ...(logoUrl ? { logoUrl } : {}),
})

/** Alta (`/clients/new`) y edición (`/clients/:clientId/edit`) de clientes. */
export function ClientFormPage() {
  const { clientId } = useParams()
  const navigate = useNavigate()
  const t = useContent().clients.form
  const { state, reload } = useApiResource<Client>(clientId ? `/api/clients/${clientId}` : null)

  const save = async (input: ClientInput) => {
    if (clientId) await apiFetch(`/api/clients/${clientId}`, { method: 'PUT', body: input })
    else await apiFetch('/api/clients', { method: 'POST', body: input })
    await navigate('/')
  }
  const form = (initial?: ClientInput) => (
    <GlassPanel className="max-w-xl">
      <ClientForm initial={initial} onSubmit={save} onCancel={() => void navigate('/')} />
    </GlassPanel>
  )

  return (
    <section aria-labelledby="client-form-title" className="flex flex-col gap-6">
      <Heading level={1} id="client-form-title">
        {clientId ? t.editTitle : t.newTitle}
      </Heading>
      {clientId ? (
        <ResourceStatus state={state} onRetry={reload}>
          {(client) => form(toInput(client))}
        </ResourceStatus>
      ) : (
        form()
      )}
    </section>
  )
}
