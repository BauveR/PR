import type { z } from 'zod'
import { ServerConfigError } from './env'

/** Error con código HTTP y un código corto, seguro para enviar al cliente. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly fields?: Record<string, string>,
  ) {
    super(code)
    this.name = 'HttpError'
  }
}

const NO_STORE = { 'Cache-Control': 'no-store' }

export function json(data: unknown, init: ResponseInit = {}): Response {
  return Response.json(data, { ...init, headers: { ...NO_STORE, ...init.headers } })
}

export const MAX_BODY_BYTES = 64 * 1024

/** Lee y valida un cuerpo JSON: tipo de contenido, tamaño máximo y esquema zod. */
export async function readJson<S extends z.ZodType>(request: Request, schema: S): Promise<z.infer<S>> {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    throw new HttpError(415, 'unsupported_media_type')
  }
  const text = await request.text()
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) throw new HttpError(413, 'payload_too_large')
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    throw new HttpError(400, 'invalid_json')
  }
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((i) => [i.path.join('.') || '_', i.code]))
    throw new HttpError(400, 'invalid_input', fields)
  }
  return parsed.data
}

/** Rechaza peticiones que cambian datos desde otro origen (defensa CSRF extra a SameSite). */
export function assertSameOrigin(request: Request): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) throw new HttpError(403, 'forbidden_origin')
}

type Handler = (request: Request) => Promise<Response>

/** Envuelve una función de la API: errores controlados → JSON; el resto → 500 genérico. */
export function handler(fn: Handler): Handler {
  return async (request) => {
    try {
      assertSameOrigin(request)
      return await fn(request)
    } catch (error) {
      if (error instanceof HttpError) {
        return json({ error: error.code, ...(error.fields ? { fields: error.fields } : {}) }, { status: error.status })
      }
      // Sin detalles al cliente; en el log solo el tipo de error, nunca secretos ni cuerpos
      console.error('[api]', error instanceof ServerConfigError ? error.message : (error as Error).name)
      return json({ error: 'internal_error' }, { status: 500 })
    }
  }
}
