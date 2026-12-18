import { vi } from 'vitest'

type Reply = { status?: number; body?: unknown }
type Handler = (body: unknown) => Reply

/**
 * Simula `fetch` por "MÉTODO /ruta". Las rutas no definidas responden 404,
 * así un test nunca hace peticiones reales.
 */
export function mockFetch(routes: Record<string, Handler | Reply>) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const key = `${init?.method ?? 'GET'} ${String(input)}`
    const route = routes[key]
    const body = typeof init?.body === 'string' ? (JSON.parse(init.body) as unknown) : undefined
    const reply = typeof route === 'function' ? route(body) : (route ?? { status: 404, body: { error: 'not_found' } })
    const status = reply.status ?? 200
    return new Response(status === 204 ? null : JSON.stringify(reply.body ?? {}), { status })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

export const anonymousSession = { 'GET /api/session': { body: { authenticated: false } } }
export const adminSession = { 'GET /api/session': { body: { authenticated: true } } }
