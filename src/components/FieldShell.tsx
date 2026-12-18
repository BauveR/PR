import { useId, type ReactNode } from 'react'
import { useContent } from '@/content/useContent'

export interface FieldA11y {
  id: string
  'aria-invalid': true | undefined
  'aria-describedby': string | undefined
}

interface Props {
  label: string
  required?: boolean | undefined
  hint?: string | undefined
  error?: string | undefined
  children: (a11y: FieldA11y) => ReactNode
}

/** Etiqueta, ayuda y error de un campo, asociados con aria-describedby. Base de FormField y TextAreaField. */
export function FieldShell({ label, required, hint, error, children }: Props) {
  const id = useId()
  const optional = useContent().common.optional
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {required ? label : `${label} `}
        {!required && <span className="font-normal text-ink-muted dark:text-paper/70">{`(${optional})`}</span>}
      </label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-ink-muted dark:text-paper/70">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  )
}

export const fieldClass = 'rounded-control border border-ink/25 bg-white px-3 py-2 text-ink dark:border-paper/30 dark:bg-night dark:text-paper'
