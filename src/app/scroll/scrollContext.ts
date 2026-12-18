import { createContext, useContext } from 'react'

export interface ScrollContextValue {
  reducedMotion: boolean
  /** Vuelve arriba al instante y recalcula los ScrollTrigger (cambio de ruta). */
  scrollToTop: () => void
}

export const ScrollContext = createContext<ScrollContextValue | null>(null)

export function useScroll(): ScrollContextValue {
  const ctx = useContext(ScrollContext)
  if (!ctx) throw new Error('useScroll must be used inside <ScrollProvider>')
  return ctx
}
