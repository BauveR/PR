import { useContent } from '@/content/useContent'

/** Mientras se descarga una página diferida. */
export function RouteFallback() {
  return (
    <p role="status" className="py-8 text-ink-muted dark:text-paper/80">
      {useContent().common.loading}
    </p>
  )
}
