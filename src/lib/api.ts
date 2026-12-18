/** Error de la API con el código corto que devuelve el servidor (p. ej. `invalid_credentials`). */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly fields?: Record<string, string>,
  ) {
    super(code)
    this.name = 'ApiError'
  }
}

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
}

/** Evento global cuando la API responde 401: la sesión ha caducado. */
export const SESSION_EXPIRED_EVENT = 'pr:session-expired'

/** Llama a `/api/*` con JSON y la cookie de sesión. Lanza `ApiError` si la respuesta no es OK. */
export async function apiFetch<T = void>(path: string, { method = 'GET', body }: ApiOptions = {}): Promise<T> {
  const init: RequestInit = { method, credentials: 'same-origin' }
  if (body !== undefined) {
    init.headers = { 'content-type': 'application/json' }
    init.body = JSON.stringify(body)
  }
  const res = await fetch(path, init)
  if (!res.ok) {
    if (res.status === 401 && path !== '/api/session') window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> }
    throw new ApiError(res.status, data.error ?? 'unknown_error', data.fields)
  }
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}
