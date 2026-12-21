/**
 * Animaciones de aparición definidas como datos. Solo transform/opacity,
 * discretas y cortas para no retrasar la lectura del dashboard.
 */
export interface RevealConfig {
  from: { opacity: number; y: number; scale?: number }
  duration: number
  stagger: number
  ease: string
  start: string
}

export const revealPresets = {
  panel: { from: { opacity: 0, y: 16 }, duration: 0.5, stagger: 0.08, ease: 'power2.out', start: 'top 85%' },
  kpi: { from: { opacity: 0, y: 8, scale: 0.98 }, duration: 0.4, stagger: 0.06, ease: 'power2.out', start: 'top 90%' },
} satisfies Record<string, RevealConfig>

export type RevealPreset = keyof typeof revealPresets
