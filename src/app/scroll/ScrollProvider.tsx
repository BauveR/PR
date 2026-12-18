import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type Lenis from 'lenis'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { ScrollContext, type ScrollContextValue } from './scrollContext'
import { syncScrollState } from './scrollState'

gsap.registerPlugin(ScrollTrigger)

function startLenis(LenisCtor: typeof Lenis): { lenis: Lenis; stop: () => void } {
  const lenis = new LenisCtor({ autoRaf: false, syncTouch: false })
  lenis.on('scroll', (l: Lenis) => {
    syncScrollState({ y: l.scroll, progress: l.progress, velocity: l.velocity, direction: l.direction })
    ScrollTrigger.update()
  })
  // Un solo reloj: el ticker de gsap mueve Lenis (segundos → milisegundos)
  const tick = (time: number) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return {
    lenis,
    stop: () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    },
  }
}

/** El reporte público es un documento para leer e imprimir: scroll nativo, sin Lenis. */
const isReportPage = () => window.location.pathname.startsWith('/report/')

/** Monta Lenis una sola vez para toda la app. Con movimiento reducido o en el reporte no se carga. */
export function ScrollProvider({ children }: { children: ReactNode }) {
  const reducedMotion = usePrefersReducedMotion()
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (reducedMotion || isReportPage()) return
    let stop: (() => void) | undefined
    let cancelled = false
    void import('lenis').then(({ default: LenisCtor }) => {
      if (cancelled) return
      const started = startLenis(LenisCtor)
      lenisRef.current = started.lenis
      stop = started.stop
    })
    return () => {
      cancelled = true
      stop?.()
      lenisRef.current = null
    }
  }, [reducedMotion])

  const value = useMemo<ScrollContextValue>(
    () => ({
      reducedMotion,
      scrollToTop: () => {
        if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true })
        else window.scrollTo(0, 0)
        ScrollTrigger.refresh()
      },
    }),
    [reducedMotion],
  )

  return <ScrollContext value={value}>{children}</ScrollContext>
}
