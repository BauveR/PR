import { vi } from 'vitest'

/** APIs del navegador que jsdom no implementa. */
export function installBrowserMocks(): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    })),
  })

  class ObserverMock {
    observe = vi.fn()
    unobserve = vi.fn()
    disconnect = vi.fn()
    takeRecords = vi.fn(() => [])
    root = null
    rootMargin = '0px'
    thresholds = [0]
  }
  vi.stubGlobal('IntersectionObserver', ObserverMock)
  vi.stubGlobal('ResizeObserver', ObserverMock)

  // axe consulta canvas para el contraste; jsdom no lo implementa
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null)
  window.scrollTo = vi.fn()
}
