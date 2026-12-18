import { useId, type InputHTMLAttributes } from 'react'
import { useContent } from '@/content/useContent'

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  name: string
  hint?: string | undefined
  error?: string | undefined
}

/** Campo de formulario con etiqueta, ayuda y error asociados (aria-describedby). */
export function FormField({ label, hint, error, required, className = '', ...input }: Props) {
  const id = useId()
  const optional = useContent().common.optional
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {required ? label : `${label} `}
        {!required && <span className="font-normal text-ink-muted dark:text-paper/70">{`(${optional})`}</span>}
      </label>
      <input
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`rounded-xl border border-ink/20 bg-white px-3 py-2 text-ink dark:bg-night dark:text-paper ${className}`}
        {...input}
      />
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
