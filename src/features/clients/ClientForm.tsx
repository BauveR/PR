import { clientInputSchema } from '@shared/schemas'
import type { ClientInput } from '@shared/types'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { FormField } from '@/components/FormField'
import { useContent } from '@/content/useContent'
import { ApiError } from '@/lib/api'

type Field = keyof ClientInput
const FIELDS: Field[] = ['name', 'reportEmail', 'brandColor', 'logoUrl']

interface Props {
  initial?: ClientInput | undefined
  onSubmit: (input: ClientInput) => Promise<void>
  onCancel: () => void
}

/** Formulario de cliente con validación zod en el navegador (la API vuelve a validar). */
export function ClientForm({ initial, onSubmit, onCancel }: Props) {
  const t = useContent().clients.form
  const formRef = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const toErrors = (fields: string[]) =>
    Object.fromEntries(FIELDS.filter((f) => fields.includes(f)).map((f) => [f, t.errors[f]]))

  useEffect(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), [errors])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const value = (f: Field) => String(data.get(f) ?? '').trim()
    const raw = { name: value('name'), reportEmail: value('reportEmail'), brandColor: value('brandColor') }
    const parsed = clientInputSchema.safeParse(value('logoUrl') ? { ...raw, logoUrl: value('logoUrl') } : raw)
    if (!parsed.success) return setErrors(toErrors(parsed.error.issues.map((i) => String(i.path[0]))))
    setErrors({})
    setFormError(null)
    setPending(true)
    try {
      await onSubmit(parsed.data)
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(toErrors(Object.keys(err.fields)))
      else setFormError(t.errors.generic)
      setPending(false)
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex max-w-lg flex-col gap-4">
      <FormField label={t.name} name="name" required maxLength={120} defaultValue={initial?.name} error={errors.name} />
      <FormField label={t.reportEmail} name="reportEmail" type="email" required autoComplete="email"
        defaultValue={initial?.reportEmail} hint={t.reportEmailHint} error={errors.reportEmail} />
      <FormField label={t.brandColor} name="brandColor" type="color" required className="h-11 w-24 p-1"
        defaultValue={initial?.brandColor ?? '#3355ff'} error={errors.brandColor} />
      <FormField label={t.logoUrl} name="logoUrl" type="url" inputMode="url"
        defaultValue={initial?.logoUrl} hint={t.logoUrlHint} error={errors.logoUrl} />
      {formError && <p role="alert" className="font-medium text-red-700 dark:text-red-300">{formError}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="rounded-control bg-action px-4 py-2 font-semibold text-white disabled:opacity-60">
          {pending ? t.saving : t.save}
        </button>
        <button type="button" onClick={onCancel} className="rounded-control border border-ink/20 px-4 py-2 font-medium">
          {t.cancel}
        </button>
      </div>
    </form>
  )
}
