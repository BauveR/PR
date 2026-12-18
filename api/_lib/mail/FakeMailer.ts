import type { MailMessage, ReportMailer } from './ReportMailer'

/** No envía nada: guarda los mensajes en memoria (útil en tests) y responde "simulado". */
export function createFakeMailer(): ReportMailer & { outbox: MailMessage[] } {
  const outbox: MailMessage[] = []
  return {
    outbox,
    send: async (message) => {
      outbox.push(message)
      return { status: 'simulated' }
    },
  }
}
