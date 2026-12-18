import { z } from 'zod'

/**
 * Variables de entorno del servidor, validadas con zod. Los errores nunca
 * llegan al cliente: la capa HTTP responde 500 con un mensaje genérico.
 */
export class ServerConfigError extends Error {
  constructor() {
    super('Invalid server configuration')
    this.name = 'ServerConfigError'
  }
}

type Env = Record<string, string | undefined>

// `.env` copiado del ejemplo deja valores vacíos: se tratan como ausentes
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === '' ? undefined : v), schema.optional())

const upstashSchema = z
  .object({
    UPSTASH_REDIS_REST_URL: optional(z.url({ protocol: /^https$/ })),
    UPSTASH_REDIS_REST_TOKEN: optional(z.string().min(1)),
  })
  .refine((e) => !e.UPSTASH_REDIS_REST_URL === !e.UPSTASH_REDIS_REST_TOKEN)

/** Credenciales de Upstash, `null` si no están configuradas. */
export function readUpstashEnv(env: Env = process.env): { url: string; token: string } | null {
  const parsed = upstashSchema.safeParse(env)
  if (!parsed.success) throw new ServerConfigError()
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = parsed.data
  return url && token ? { url, token } : null
}

/** ¿Se está ejecutando en Vercel (sistema de archivos de solo lectura)? */
export const isVercel = (env: Env = process.env): boolean => Boolean(env.VERCEL)

const authSchema = z.object({
  ADMIN_PASSWORD: z.string().min(8).max(200),
  REPORT_TOKEN_SECRET: z.string().min(32),
})

/** Contraseña de administrador y secreto de firma. Obligatorios: sin ellos no hay acceso. */
export function readAuthEnv(env: Env = process.env): { adminPassword: string; secret: string } {
  const parsed = authSchema.safeParse(env)
  if (!parsed.success) throw new ServerConfigError()
  return { adminPassword: parsed.data.ADMIN_PASSWORD, secret: parsed.data.REPORT_TOKEN_SECRET }
}

const mailSchema = z
  .object({
    RESEND_API_KEY: optional(z.string().min(1)),
    MAIL_FROM: optional(z.string().min(3).max(200)),
  })
  .refine((e) => !e.RESEND_API_KEY || Boolean(e.MAIL_FROM))

/** Resend (clave y remitente) o `null` si no está configurado: entonces los envíos se simulan. */
export function readMailEnv(env: Env = process.env): { apiKey: string; from: string } | null {
  const parsed = mailSchema.safeParse(env)
  if (!parsed.success) throw new ServerConfigError()
  const { RESEND_API_KEY: apiKey, MAIL_FROM: from } = parsed.data
  return apiKey && from ? { apiKey, from } : null
}
