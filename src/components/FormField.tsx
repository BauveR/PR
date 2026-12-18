import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { FieldShell, fieldClass } from './FieldShell'

interface Common {
  label: string
  name: string
  hint?: string | undefined
  error?: string | undefined
}
type InputProps = Common & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>
type TextAreaProps = Common & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>

/** Campo de texto con etiqueta, ayuda y error accesibles. */
export function FormField({ label, hint, error, required, className = '', ...input }: InputProps) {
  return (
    <FieldShell label={label} required={required} hint={hint} error={error}>
      {(a11y) => <input required={required} className={`${fieldClass} ${className}`} {...a11y} {...input} />}
    </FieldShell>
  )
}

/** Área de texto con etiqueta, ayuda y error accesibles. */
export function TextAreaField({ label, hint, error, required, className = '', ...input }: TextAreaProps) {
  return (
    <FieldShell label={label} required={required} hint={hint} error={error}>
      {(a11y) => <textarea required={required} className={`${fieldClass} ${className}`} {...a11y} {...input} />}
    </FieldShell>
  )
}
