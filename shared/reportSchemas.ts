import { z } from 'zod'
import { email, idSchema } from './primitives'
import { dateRangeSchema } from './schemas'

/** Crear enlace de reporte: caducidad en días (por defecto 90). */
export const reportLinkInputSchema = z.object({ days: z.int().min(1).max(365).optional() })

/** Enviar el informe por email: destinatario (por defecto el del cliente), periodo e idioma. */
export const sendReportInputSchema = z.object({
  clientId: idSchema,
  to: email.optional(),
  range: dateRangeSchema.optional(),
  locale: z.enum(['es', 'ca', 'en']).optional(),
})
