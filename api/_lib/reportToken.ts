import type { Client } from '../../shared/types'
import { hmac, safeEqual } from './crypto'
import { readAuthEnv } from './env'
import { HttpError } from './http'
import type { Storage } from './storage'

export const DEFAULT_TOKEN_DAYS = 90
const DAY_S = 86_400
/** `versión.caducidad.firma`: solo caracteres seguros en una URL. */
const TOKEN_FORMAT = /^(\d{1,9})\.(\d{10})\.([A-Za-z0-9_-]{43})$/

/**
 * La firma cubre el cliente, la versión y la caducidad, con un prefijo propio para no
 * confundirse nunca con otras firmas hechas con el mismo secreto.
 */
const sign = (secret: string, clientId: string, version: number, exp: number) =>
  hmac(secret, `report-token|${clientId}|${version}|${exp}`)

/** Ruta pública del reporte; el token va en la query y nunca se guarda en el servidor. */
export const reportPath = (clientId: string, token: string) =>
  `/report/${encodeURIComponent(clientId)}?token=${encodeURIComponent(token)}`

/** Token del reporte de un cliente, válido `days` días o hasta que se revoque. */
export function createReportToken(secret: string, client: Client, days = DEFAULT_TOKEN_DAYS, now = Date.now()) {
  const exp = Math.floor(now / 1000) + days * DAY_S
  const token = `${client.reportTokenVersion}.${exp}.${sign(secret, client.id, client.reportTokenVersion, exp)}`
  return { token, expiresAt: new Date(exp * 1000).toISOString() }
}

/** ¿Da acceso este token al reporte de este cliente? (firma, versión vigente y caducidad). */
export function verifyReportToken(secret: string, client: Client, token: string, now = Date.now()): boolean {
  const match = TOKEN_FORMAT.exec(token)
  if (!match) return false
  const [, version = '', exp = '', signature = ''] = match
  const valid = safeEqual(signature, sign(secret, client.id, Number(version), Number(exp)))
  return valid && Number(version) === client.reportTokenVersion && Number(exp) * 1000 > now
}

/**
 * Para las rutas públicas del reporte: devuelve el cliente si el token es válido.
 * Cualquier fallo responde 404, para no revelar qué clientes existen.
 */
export async function requireReportAccess(storage: Storage, clientId: string, token: string | null): Promise<Client> {
  const { secret } = readAuthEnv()
  const client = await storage.getClient(clientId)
  if (!client || !token || !verifyReportToken(secret, client, token)) throw new HttpError(404, 'not_found')
  return client
}
