/**
 * Progreso del scroll en un objeto mutable. Se lee desde animaciones (gsap, rAF),
 * nunca desde useState: provocaría re-renders 60 veces por segundo.
 */
export interface ScrollState {
  y: number
  progress: number
  velocity: number
  direction: -1 | 0 | 1
}

export const scrollState: ScrollState = { y: 0, progress: 0, velocity: 0, direction: 0 }

export function syncScrollState(source: ScrollState): void {
  scrollState.y = source.y
  scrollState.progress = source.progress
  scrollState.velocity = source.velocity
  scrollState.direction = source.direction
}
