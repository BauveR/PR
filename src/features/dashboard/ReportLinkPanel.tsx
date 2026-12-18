import type { DateRange } from '@shared/types'
import { useState } from 'react'
import { CopyButton } from '@/components/CopyButton'
import { GlassPanel } from '@/components/GlassPanel'
import { Heading } from '@/components/Heading'
import { useContent, useLocale } from '@/content/useContent'
import { apiFetch } from '@/lib/api'
import { fill, formatDate } from '@/lib/format'

type State = { status: 'idle' | 'busy' | 'confirm' | 'revoked' | 'error' } | { status: 'ready'; url: string; expiresAt: string }
const button = 'rounded-control px-3 py-2 text-sm font-medium'

/** Crear, copiar y revocar el enlace público al informe del periodo seleccionado. */
export function ReportLinkPanel({ clientId, range }: { clientId: string; range: DateRange }) {
  const t = useContent().dashboard.reportLink
  const locale = useLocale()
  const [state, setState] = useState<State>({ status: 'idle' })
  const base = `/api/report-links/${encodeURIComponent(clientId)}`

  const create = async () => {
    setState({ status: 'busy' })
    try {
      const { path, expiresAt } = await apiFetch<{ path: string; expiresAt: string }>(base, { method: 'POST', body: {} })
      const url = `${window.location.origin}${path}&from=${range.from}&to=${range.to}`
      setState({ status: 'ready', url, expiresAt })
    } catch {
      setState({ status: 'error' })
    }
  }
  const revoke = async () => {
    try {
      await apiFetch(base, { method: 'DELETE' })
      setState({ status: 'revoked' })
    } catch {
      setState({ status: 'error' })
    }
  }

  return (
    <GlassPanel as="section" aria-label={t.title} className="flex flex-col gap-3">
      <Heading level={2} look={3}>{t.title}</Heading>
      <p className="max-w-prose text-sm text-ink-muted dark:text-paper/80">{t.description}</p>
      {state.status === 'ready' && (
        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-1 text-sm font-medium">
            {t.url}
            <input readOnly value={state.url} onFocus={(e) => e.target.select()}
              className="rounded-control border border-ink/25 bg-white px-3 py-2 font-mono text-xs dark:border-paper/30 dark:bg-night" />
          </label>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <CopyButton text={state.url} label={t.copy} accessibleLabel={t.copyLabel} copiedMessage={t.copied} />
            <a href={state.url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent underline-offset-4 hover:underline">{t.open}</a>
            <span className="text-ink-muted dark:text-paper/80">{fill(t.expires, { date: formatDate(state.expiresAt, locale) })}</span>
          </div>
        </div>
      )}
      {state.status === 'revoked' && <p role="status" className="text-sm">{t.revoked}</p>}
      {state.status === 'error' && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{t.error}</p>}
      {state.status === 'confirm' ? (
        <div role="group" aria-label={t.revoke} className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium">{t.revokeWarning}</p>
          <button type="button" onClick={() => void revoke()} className={`${button} bg-red-700 text-white`}>{t.confirmRevoke}</button>
          <button type="button" onClick={() => setState({ status: 'idle' })} className={button}>{t.cancel}</button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={state.status === 'busy'} onClick={() => void create()} className={`${button} bg-action text-white disabled:opacity-60`}>
            {state.status === 'busy' ? t.creating : t.create}
          </button>
          <button type="button" onClick={() => setState({ status: 'confirm' })} className={`${button} border border-ink/25 dark:border-paper/30`}>{t.revoke}</button>
        </div>
      )}
    </GlassPanel>
  )
}
