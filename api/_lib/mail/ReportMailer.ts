import { readMailEnv } from '../env'
import { createFakeMailer } from './FakeMailer'
import { createResendMailer } from './ResendMailer'

export interface MailMessage {
  to: string
  subject: string
  html: string
  text: string
}

/** Resultado de un envío: real (`sent`) o simulado (`simulated`, sin proveedor configurado). */
export interface MailResult {
  status: 'sent' | 'simulated'
}

/** Envía el email del informe. Lanza `MailError` si el proveedor lo rechaza. */
export interface ReportMailer {
  send(message: MailMessage): Promise<MailResult>
}

/** Error del proveedor con un código corto: nunca incluye la clave ni la respuesta completa. */
export class MailError extends Error {
  constructor(readonly code: string) {
    super(code)
    this.name = 'MailError'
  }
}

/** Resend si está configurado; si no, FakeMailer (en local y en demos). */
export function createMailer(env = process.env): ReportMailer {
  const config = readMailEnv(env)
  return config ? createResendMailer(config) : createFakeMailer()
}
