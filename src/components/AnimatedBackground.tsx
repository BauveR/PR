import { usePageVisible } from '@/hooks/usePageVisible'

/** Tintas de imprenta detrás del cristal. Decorativo; se pausa con la pestaña oculta. */
export function AnimatedBackground() {
  const visible = usePageVisible()
  return (
    <div className="ink-background" data-paused={!visible} aria-hidden="true" data-testid="ink-background">
      <span className="ink-blob ink-blob--cyan" />
      <span className="ink-blob ink-blob--magenta" />
      <span className="ink-blob ink-blob--yellow" />
    </div>
  )
}
