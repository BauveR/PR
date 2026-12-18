import type { ReactNode } from 'react'
import { useContent } from '@/content/useContent'
import type { ResourceState } from '@/hooks/useApiResource'

interface Props<T> {
  state: ResourceState<T>
  onRetry: () => void
  children: (data: T) => ReactNode
}

/** Muestra carga y error de un recurso de forma accesible; con datos, delega en `children`. */
export function ResourceStatus<T>({ state, onRetry, children }: Props<T>) {
  const t = useContent().common
  if (state.status === 'loading') {
    return (
      <p role="status" className="py-8 text-ink-muted dark:text-paper/80">
        {t.loading}
      </p>
    )
  }
  if (state.status === 'error') {
    return (
      <div role="alert" className="flex items-center gap-3 py-8">
        <p>{t.loadError}</p>
        <button type="button" onClick={onRetry} className="rounded-lg border border-ink/20 px-3 py-1.5 font-medium">
          {t.retry}
        </button>
      </div>
    )
  }
  return <>{children(state.data)}</>
}
