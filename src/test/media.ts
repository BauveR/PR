import { vi } from 'vitest'

/**
 * Simula qué media queries coinciden. Devuelve `change(query, matches)`
 * para emitir un cambio a los suscriptores.
 */
export function mockMediaQueries(matching: string[] = []) {
  const active = new Set(matching)
  const listeners = new Map<string, Set<() => void>>()
  vi.mocked(window.matchMedia).mockImplementation((query: string) => ({
    get matches() {
      return active.has(query)
    },
    media: query,
    onchange: null,
    addEventListener: (_: string, cb: () => void) => {
      listeners.set(query, (listeners.get(query) ?? new Set()).add(cb))
    },
    removeEventListener: (_: string, cb: () => void) => listeners.get(query)?.delete(cb),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  }) as unknown as MediaQueryList)

  return {
    change(query: string, matches: boolean) {
      if (matches) active.add(query)
      else active.delete(query)
      listeners.get(query)?.forEach((cb) => cb())
    },
  }
}
