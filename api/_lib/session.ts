import { hmac, safeEqual } from './crypto'
import { readAuthEnv } from './env'
import { HttpError } from './http'

export const SESSION_COOKIE = 'pr_session'
export const SESSION_TTL_SECONDS = 8 * 60 * 60

type Env = Record<string, string | undefined>

// La clave depende de la contraseña: cambiarla invalida todas las sesiones abiertas
const sessionKey = (env: Env) => {
  const { adminPassword, secret } = readAuthEnv(env)
  return hmac(secret, `session-key:${adminPassword}`)
}

const cookieAttrs = (request: Request, maxAge: number) => {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  return `Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`
}

/** ¿Coincide la contraseña? Comparación en tiempo constante. */
export function checkPassword(input: string, env: Env = process.env): boolean {
  return safeEqual(input, readAuthEnv(env).adminPassword)
}

/** Cabecera Set-Cookie con un token firmado `exp.firma`. */
export function createSessionCookie(request: Request, env: Env = process.env, now = Date.now()): string {
  const exp = Math.floor(now / 1000) + SESSION_TTL_SECONDS
  const token = `${exp}.${hmac(sessionKey(env), `session:${exp}`)}`
  return `${SESSION_COOKIE}=${token}; ${cookieAttrs(request, SESSION_TTL_SECONDS)}`
}

export function clearSessionCookie(request: Request): string {
  return `${SESSION_COOKIE}=; ${cookieAttrs(request, 0)}`
}

function readCookie(request: Request, name: string): string | undefined {
  const cookies = request.headers.get('cookie')?.split(';') ?? []
  const match = cookies.map((c) => c.trim()).find((c) => c.startsWith(`${name}=`))
  return match?.slice(name.length + 1)
}

export function isAuthenticated(request: Request, env: Env = process.env, now = Date.now()): boolean {
  const [exp, signature] = readCookie(request, SESSION_COOKIE)?.split('.') ?? []
  if (!exp || !signature || !/^\d+$/.test(exp)) return false
  if (Number(exp) * 1000 <= now) return false
  return safeEqual(signature, hmac(sessionKey(env), `session:${exp}`))
}

/** Exige sesión de administrador; si no, 401. Se comprueba siempre en el servidor. */
export function requireAdmin(request: Request, env: Env = process.env): void {
  if (!isAuthenticated(request, env)) throw new HttpError(401, 'unauthorized')
}
