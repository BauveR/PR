import type { ReactNode } from 'react'

const STYLES = {
  1: 'font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl',
  2: 'font-display text-2xl font-semibold leading-snug',
  3: 'text-base font-semibold',
} as const

interface Props {
  level: keyof typeof STYLES
  /** Estilo visual si difiere del nivel semántico (p. ej. h2 con aspecto de título de panel). */
  look?: keyof typeof STYLES
  id?: string | undefined
  className?: string
  children: ReactNode
}

/** Escala tipográfica: titulares en Newsreader, subtítulos de panel en Inter. */
export function Heading({ level, look = level, id, className = '', children }: Props) {
  const Tag = `h${level}` as const
  return (
    <Tag id={id} className={`${STYLES[look]} ${className}`}>
      {children}
    </Tag>
  )
}
