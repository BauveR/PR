import gsap from 'gsap'
import { useLayoutEffect, type RefObject } from 'react'
import { revealPresets, type RevealPreset } from './revealPresets'
import { useScroll } from './scrollContext'

/**
 * Anima la aparición de los hijos `[data-reveal]` de `ref` al entrar en pantalla.
 * Con movimiento reducido no anima: los elementos quedan en su estado final.
 */
export function useScrollReveal(
  ref: RefObject<HTMLElement | null>,
  preset: RevealPreset,
  targets = '[data-reveal]',
): void {
  const { reducedMotion } = useScroll()

  useLayoutEffect(() => {
    const root = ref.current
    if (!root || reducedMotion) return
    const { from, duration, stagger, ease, start } = revealPresets[preset]
    const ctx = gsap.context(() => {
      gsap.from(targets, { ...from, duration, stagger, ease, scrollTrigger: { trigger: root, start, once: true } })
    }, root)
    return () => ctx.revert()
  }, [ref, preset, targets, reducedMotion])
}
