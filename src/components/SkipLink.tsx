import type { ReactNode } from 'react'

/** Enlace para saltar la navegación con teclado. Visible solo al recibir el foco. */
export function SkipLink({ targetId, children }: { targetId: string; children: ReactNode }) {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-white focus:px-4 focus:py-2 focus:text-ink focus:shadow-lg"
    >
      {children}
    </a>
  )
}
