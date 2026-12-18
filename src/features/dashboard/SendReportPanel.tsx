import type { DateRange, ReportDelivery } from '@shared/types'
import { useState, type FormEvent } from 'react'
import { FormField } from '@/components/FormField'
import { GlassPanel } from '@/components/GlassPanel'
import { Heading } from '@/components/Heading'
import { useContent, useLocale } from '@/content/useContent'
import { apiFetch } from '@/lib/api'
import { fill } from '@/lib/format'

type State = { status: 'idle' | 'sending' | 'error' } | { status: 'done'; delivery: ReportDelivery }

interface Props {
  clientId: string
  defaultTo: string
  range: DateRange
  onSent?: () => void
}

/** Envía el informe del periodo por email (al contacto del cliente o a otra dirección). */
export function SendReportPanel({ clientId, defaultTo, range, onSent }: Props) {
  const t = useContent().dashboard.sendReport
  const locale = useLocale()
  const [to, setTo] = useState(defaultTo)
  const [state, setState] = useState<State>({ status: 'idle' })

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setState({ status: 'sending' })
    try {
      const delivery = await apiFetch<ReportDelivery>('/api/report-sends', { method: 'POST', body: { clientId, to, range, locale } })
      setState({ status: 'done', delivery })
      onSent?.()
    } catch {
      setState({ status: 'error' })
    }
  }

  return (
    <GlassPanel as="section" aria-label={t.title} className="flex flex-col gap-3">
      <Heading level={2} look={3}>{t.title}</Heading>
      <p className="max-w-prose text-sm text-ink-muted dark:text-paper/80">{t.description}</p>
      <form onSubmit={(e) => void submit(e)} className="flex flex-wrap items-end gap-3">
        <div className="min-w-64 flex-1">
          <FormField label={t.to} name="to" type="email" required value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <button type="submit" disabled={state.status === 'sending'}
          className="rounded-control bg-action px-3 py-2 text-sm font-medium text-white disabled:opacity-60">
          {state.status === 'sending' ? t.sending : t.submit}
        </button>
      </form>
      {state.status === 'done' && (
        <p role="status" className="text-sm">{fill(state.delivery.status === 'sent' ? t.sent : t.simulated, { to: state.delivery.to })}</p>
      )}
      {state.status === 'error' && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{t.error}</p>}
    </GlassPanel>
  )
}
