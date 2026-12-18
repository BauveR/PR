/** Utilidades para llamar a las funciones de la API en tests. */
export const BASE = 'https://pr.example'

export const TEST_ENV = {
  ADMIN_PASSWORD: 'test-password-not-secret',
  REPORT_TOKEN_SECRET: 'test-signing-key-not-secret-0123456789',
}

export function stubAuthEnv(): void {
  for (const [k, v] of Object.entries(TEST_ENV)) vi.stubEnv(k, v)
}

interface Options {
  body?: unknown
  cookie?: string
  origin?: string
  contentType?: string
}

export function makeRequest(method: string, path: string, opts: Options = {}): Request {
  const headers = new Headers()
  if (opts.cookie) headers.set('cookie', opts.cookie)
  if (opts.origin) headers.set('origin', opts.origin)
  if (opts.body !== undefined) headers.set('content-type', opts.contentType ?? 'application/json')
  const body = opts.body === undefined ? null : typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body)
  return new Request(`${BASE}${path}`, { method, headers, body })
}

/** Extrae `nombre=valor` de una cabecera Set-Cookie para reenviarla. */
export const cookieFrom = (res: Response) => res.headers.get('set-cookie')?.split(';')[0] ?? ''

/** Petición con sesión de administrador válida (requiere stubAuthEnv). */
export async function adminCookie(): Promise<string> {
  const { createSessionCookie } = await import('./session')
  return createSessionCookie(makeRequest('POST', '/api/session')).split(';')[0] ?? ''
}
