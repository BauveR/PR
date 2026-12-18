import { MailError, type ReportMailer } from './ReportMailer'

export const RESEND_ENDPOINT = 'https://api.resend.com/emails'
const TIMEOUT_MS = 10_000

interface Options {
  apiKey: string
  from: string
  fetchFn?: typeof fetch
}

/** Envío real con la API HTTP de Resend (sin SDK). La clave solo viaja en la cabecera. */
export function createResendMailer({ apiKey, from, fetchFn = fetch }: Options): ReportMailer {
  return {
    send: async ({ to, subject, html, text }) => {
      let res: Response
      try {
        res = await fetchFn(RESEND_ENDPOINT, {
          method: 'POST',
          headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
          body: JSON.stringify({ from, to: [to], subject, html, text }),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        })
      } catch {
        throw new MailError('provider_unreachable')
      }
      if (!res.ok) throw new MailError(`provider_${res.status}`)
      return { status: 'sent' }
    },
  }
}
