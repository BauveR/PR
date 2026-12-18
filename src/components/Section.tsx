import { useId, type ReactNode } from 'react'
import { Heading } from './Heading'

interface Props {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}

/** Sección con título (h2) asociado por aria-labelledby. */
export function Section({ title, description, actions, children }: Props) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Heading level={2} id={id}>{title}</Heading>
          {description && <p className="mt-1 max-w-prose text-ink-muted dark:text-paper/80">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}
