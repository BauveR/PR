import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'
import type * as Recharts from 'recharts'
import { vi } from 'vitest'

const gsapMock = {
  registerPlugin: vi.fn(),
  ticker: { add: vi.fn(), remove: vi.fn(), lagSmoothing: vi.fn() },
  context: vi.fn((fn?: () => void) => {
    fn?.()
    return { revert: vi.fn(), add: vi.fn() }
  }),
  matchMedia: vi.fn(() => ({ add: vi.fn(), revert: vi.fn() })),
  to: vi.fn(),
  from: vi.fn(),
  fromTo: vi.fn(),
  set: vi.fn(),
  timeline: vi.fn(() => ({ to: vi.fn(), from: vi.fn(), fromTo: vi.fn(), kill: vi.fn() })),
}

vi.mock('gsap', () => ({ default: gsapMock, gsap: gsapMock }))

const scrollTriggerMock = {
  update: vi.fn(),
  refresh: vi.fn(),
  create: vi.fn(() => ({ kill: vi.fn() })),
  getAll: vi.fn(() => []),
  killAll: vi.fn(),
}

vi.mock('gsap/ScrollTrigger', () => ({
  default: scrollTriggerMock,
  ScrollTrigger: scrollTriggerMock,
}))

vi.mock('lenis', () => ({
  default: vi.fn(function Lenis() {
    return { on: vi.fn(), off: vi.fn(), raf: vi.fn(), scrollTo: vi.fn(), destroy: vi.fn() }
  }),
}))

/** ResponsiveContainer mide el DOM (0×0 en jsdom): se sustituye por un tamaño fijo. */
vi.mock('recharts', async (importOriginal) => {
  const original = await importOriginal<typeof Recharts>()
  const size = { width: 800, height: 400 }
  return {
    ...original,
    ResponsiveContainer: ({ children }: { children: ReactNode }) => (
      <div style={size}>
        {isValidElement(children) ? cloneElement(children as ReactElement<typeof size>, size) : children}
      </div>
    ),
  }
})
