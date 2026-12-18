import { lastDays } from '../../shared/dates'
import { sendReportInputSchema } from '../../shared/reportSchemas'
import { computeStats } from '../../shared/stats'
import type { ReportDelivery } from '../../shared/types'
import { readAuthEnv } from '../_lib/env'
import { handler, HttpError, json, readJson } from '../_lib/http'
import { newId } from '../_lib/ids'
import { buildReportEmail } from '../_lib/mail/reportEmail'
import { createMailer, MailError, type ReportMailer } from '../_lib/mail/ReportMailer'
import { DEFAULT_DAYS } from '../_lib/range'
import { createReportToken, reportPath } from '../_lib/reportToken'
import { requireAdmin } from '../_lib/session'
import { getStorage, type Storage } from '../_lib/storage'

/**
 * POST: envía por email el informe del periodo con un enlace firmado nuevo y deja el envío
 * registrado (enviado, simulado o fallido). Solo administración.
 */
export function createReportSendHandlers(storage: () => Storage = getStorage, mailer: () => ReportMailer = createMailer) {
  return {
    POST: handler(async (request) => {
      requireAdmin(request)
      const input = await readJson(request, sendReportInputSchema)
      const client = await storage().getClient(input.clientId)
      if (!client) throw new HttpError(404, 'not_found')
      const range = input.range ?? lastDays(DEFAULT_DAYS)
      const [links, clicks] = await Promise.all([storage().listLinks(client.id), storage().listClicks(client.id, range)])
      const { token, expiresAt } = createReportToken(readAuthEnv().secret, client)
      const reportUrl = `${new URL(request.url).origin}${reportPath(client.id, token)}&from=${range.from}&to=${range.to}`
      const to = input.to ?? client.reportEmail
      const message = buildReportEmail({
        to,
        clientName: client.name,
        brandColor: client.brandColor,
        stats: computeStats(links, clicks, range),
        reportUrl,
        expiresAt,
        locale: input.locale ?? 'es',
      })
      const base = { id: newId(), clientId: client.id, to, at: new Date().toISOString() }
      try {
        const { status } = await mailer().send(message)
        const delivery: ReportDelivery = { ...base, status }
        await storage().addDelivery(delivery)
        return json(delivery, { status: 201 })
      } catch (error) {
        if (!(error instanceof MailError)) throw error
        await storage().addDelivery({ ...base, status: 'failed', error: error.code })
        throw new HttpError(502, 'send_failed')
      }
    }),
  }
}

export const { POST } = createReportSendHandlers()
