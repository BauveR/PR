import { newsLinkUpdateSchema } from '@shared/schemas'
import type { NewsLink, NewsLinkUpdate } from '@shared/types'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { FormField } from '@/components/FormField'
import { useContent } from '@/content/useContent'

type Field = 'title' | 'outlet' | 'publishedAt' | 'imageUrl' | 'utmCampaign'
const FIELDS: Field[] = ['title', 'outlet', 'publishedAt', 'imageUrl', 'utmCampaign']

interface Props {
  link: NewsLink
  onSubmit: (changes: NewsLinkUpdate) => Promise<void>
  onCancel: () => void
}

/** Corrección manual de los datos de una noticia (cuando la extracción automática falla). */
export function NewsLinkForm({ link, onSubmit, onCancel }: Props) {
  const t = useContent().news.edit
  const formRef = useRef<HTMLFormElement>(null)
  const [utm, setUtm] = useState(Boolean(link.utm))
  const [errors, setErrors] = useState<Partial<Record<Field | 'form', string>>>({})
  const [pending, setPending] = useState(false)

  useEffect(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), [errors])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const value = (f: Field) => String(data.get(f) ?? '').trim()
    const date = value('publishedAt')
    const keepTime = date && date === link.publishedAt?.slice(0, 10)
    const parsed = newsLinkUpdateSchema.safeParse({
      title: value('title'),
      outlet: value('outlet'),
      ...(date ? { publishedAt: keepTime ? link.publishedAt : `${date}T00:00:00.000Z` } : {}),
      ...(value('imageUrl') ? { imageUrl: value('imageUrl') } : {}),
      utmCampaign: utm ? value('utmCampaign') : null,
    })
    if (!parsed.success) {
      const fields = parsed.error.issues.map((i) => String(i.path[0]))
      return setErrors(Object.fromEntries(FIELDS.filter((f) => fields.includes(f)).map((f) => [f, t.errors[f]])))
    }
    setErrors({})
    setPending(true)
    try {
      await onSubmit(parsed.data)
    } catch {
      setErrors({ form: t.errors.generic })
      setPending(false)
    }
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-4">
      <FormField label={t.titleLabel} name="title" required maxLength={300} defaultValue={link.title} error={errors.title} />
      <FormField label={t.outlet} name="outlet" required maxLength={120} defaultValue={link.outlet} error={errors.outlet} />
      <FormField label={t.publishedAt} name="publishedAt" type="date" defaultValue={link.publishedAt?.slice(0, 10)} error={errors.publishedAt} />
      <FormField label={t.imageUrl} name="imageUrl" type="url" defaultValue={link.imageUrl} error={errors.imageUrl} />
      <label className="flex items-center gap-2 font-medium">
        <input type="checkbox" checked={utm} onChange={(e) => setUtm(e.target.checked)} className="size-4" />
        {t.utmToggle}
      </label>
      {utm && <FormField label={t.utmCampaign} name="utmCampaign" required maxLength={120} defaultValue={link.utm?.campaign} error={errors.utmCampaign} />}
      {errors.form && <p role="alert" className="font-medium text-red-700 dark:text-red-300">{errors.form}</p>}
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
