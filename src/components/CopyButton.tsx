import { useState } from 'react'

interface Props {
  text: string
  label: string
  accessibleLabel: string
  copiedMessage: string
}

/** Copia un texto al portapapeles y lo anuncia a los lectores de pantalla. */
export function CopyButton({ text, label, accessibleLabel, copiedMessage }: Props) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" onClick={() => void copy()} aria-label={accessibleLabel}
        className="rounded-lg border border-ink/20 px-2 py-1 text-xs font-medium dark:border-paper/20">
        {label}
      </button>
      <span role="status" className="text-xs text-ink-muted dark:text-paper/75">
        {copied ? copiedMessage : ''}
      </span>
    </span>
  )
}
