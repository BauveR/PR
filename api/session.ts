import { loginInputSchema } from '../shared/schemas'
import { handler, HttpError, json, readJson } from './_lib/http'
import { checkPassword, clearSessionCookie, createSessionCookie, isAuthenticated } from './_lib/session'

/** GET: ¿hay sesión? · POST: iniciar sesión · DELETE: cerrar sesión */
export const GET = handler(async (request) => json({ authenticated: isAuthenticated(request) }))

export const POST = handler(async (request) => {
  const { password } = await readJson(request, loginInputSchema)
  if (!checkPassword(password)) throw new HttpError(401, 'invalid_credentials')
  return new Response(null, {
    status: 204,
    headers: { 'Set-Cookie': createSessionCookie(request), 'Cache-Control': 'no-store' },
  })
})

export const DELETE = handler(async (request) =>
  new Response(null, { status: 204, headers: { 'Set-Cookie': clearSessionCookie(request) } }),
)
