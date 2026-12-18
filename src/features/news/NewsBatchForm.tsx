import { parseUrlLines } from '@shared/links'
import { MAX_LINKS_PER_BATCH } from '@shared/schemas'
import { useId, useState, type FormEvent } from 'react'
import { FormField, TextAreaField } from '@/components/FormField'
import { GlassPanel } from '@/components/GlassPanel'
import { useContent } from '@/content/useContent'
import { apiFetch } from '@/lib/api'
import { fill } from '@/lib/format'

type Created = { created: { metadata: 'ok' | 'failed' }[] }

/** Pegar varios enlaces (uno por línea) con UTM opcional. */
export function NewsBatchForm({ clientId, onCreated }: { clientId: string; onCreated: () => void }) {
  const t = useContent().news.add
  const headingId = useId()
  const [utm, setUtm] = useState(false)
  const [errors, setErrors] = useState<{ urls?: string; utmCampaign?: string; form?: string }>({})
  const [result, setResult] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const { urls, invalidLines } = parseUrlLines(String(data.get('urls') ?? ''))
    const campaign = String(data.get('utmCampaign') ?? '').trim()
    const next = {
      ...(invalidLines.length ? { urls: fill(t.errors.invalidLines, { lines: invalidLines.join(', ') }) } : {}),
      ...(!invalidLines.length && !urls.length ? { urls: t.errors.empty } : {}),
      ...(urls.length > MAX_LINKS_PER_BATCH ? { urls: fill(t.errors.tooMany, { max: MAX_LINKS_PER_BATCH }) } : {}),
      ...(utm && !campaign ? { utmCampaign: t.errors.utmCampaign } : {}),
    }
    setErrors(next)
    setResult('')
    if (Object.keys(next).length) return
    setPending(true)
    try {
      const body = { clientId, urls, ...(utm ? { utmCampaign: campaign } : {}) }
      const { created } = await apiFetch<Created>('/api/links', { method: 'POST', body })
      const failed = created.filter((c) => c.metadata === 'failed').length
      setResult([fill(t.result, { count: created.length }), failed ? fill(t.resultFailed, { count: failed }) : ''].join(' ').trim())
      form.reset()
      setUtm(false)
      onCreated()
    } catch {
      setErrors({ form: t.errors.generic })
    } finally {
      setPending(false)
    }
  }

  return (
    <GlassPanel as="section" aria-labelledby={headingId} className="flex flex-col gap-4">
      <h2 id={headingId} className="text-xl font-semibold">{t.title}</h2>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <TextAreaField label={t.urls} name="urls" required rows={5} spellCheck={false} className="font-mono text-sm"
          hint={fill(t.urlsHint, { max: MAX_LINKS_PER_BATCH })} error={errors.urls} />
        <label className="flex items-center gap-2 font-medium">
          <input type="checkbox" checked={utm} onChange={(e) => setUtm(e.target.checked)} className="size-4" />
          {t.utmToggle}
        </label>
        {utm && <FormField label={t.utmCampaign} name="utmCampaign" required maxLength={120} hint={t.utmHint} error={errors.utmCampaign} />}
        {errors.form && <p role="alert" className="font-medium text-red-700 dark:text-red-300">{errors.form}</p>}
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={pending} className="rounded-control bg-action px-4 py-2 font-semibold text-white disabled:opacity-60">
            {pending ? t.submitting : t.submit}
          </button>
          <p role="status" className="text-sm">{result}</p>
        </div>
      </form>
    </GlassPanel>
  )
}
