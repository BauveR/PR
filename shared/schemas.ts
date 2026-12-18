import { z } from 'zod'
import { daysInRange, MAX_RANGE_DAYS } from './dates'
import {
  countryCode,
  deliveryStatus,
  deviceType,
  email,
  hexColor,
  httpUrl,
  idSchema,
  isoDate,
  isoDateTime,
  newsUrl,
  shortText,
  slugSchema,
} from './primitives'

export const MAX_LINKS_PER_BATCH = 50

/* ---------- Entidades guardadas ---------- */

export const clientSchema = z.object({
  id: idSchema,
  name: shortText(120),
  logoUrl: httpUrl.optional(),
  brandColor: hexColor,
  reportEmail: email,
  demo: z.boolean(),
  reportTokenVersion: z.int().min(1),
  createdAt: isoDateTime,
})

export const utmSchema = z.object({ source: shortText(120), campaign: shortText(120) })

export const newsMetaSchema = z.object({
  title: shortText(300),
  outlet: shortText(120),
  publishedAt: isoDateTime.optional(),
  imageUrl: httpUrl.optional(),
})

export const newsLinkSchema = newsMetaSchema.extend({
  id: idSchema,
  clientId: idSchema,
  slug: slugSchema,
  url: httpUrl,
  utm: utmSchema.optional(),
  demo: z.boolean(),
  createdAt: isoDateTime,
})

/** Sin IP ni user-agent completo (RGPD): solo fecha, referrer, país y dispositivo. */
export const clickEventSchema = z.object({
  linkId: idSchema,
  clientId: idSchema,
  at: isoDateTime,
  referrer: z.string().max(255).optional(),
  country: countryCode.optional(),
  device: deviceType,
})

export const reportDeliverySchema = z.object({
  id: idSchema,
  clientId: idSchema,
  to: email,
  at: isoDateTime,
  status: deliveryStatus,
  error: z.string().max(500).optional(),
})

/* ---------- Entradas de formularios y API ---------- */

export const clientInputSchema = clientSchema.pick({ name: true, logoUrl: true, brandColor: true, reportEmail: true })

export const newsBatchInputSchema = z.object({
  clientId: idSchema,
  urls: z.array(newsUrl).min(1).max(MAX_LINKS_PER_BATCH),
  utmCampaign: shortText(120).optional(),
})

/** PATCH de una noticia: campo presente = se actualiza; `utmCampaign: null` quita los UTM. */
export const newsLinkUpdateSchema = newsMetaSchema.partial().extend({ utmCampaign: shortText(120).nullable().optional() })
export const linksQuerySchema = z.object({ clientId: idSchema })

export const metadataRequestSchema = z.object({ url: httpUrl })
export const loginInputSchema = z.object({ password: z.string().min(1).max(200) })
export const sendReportInputSchema = z.object({ clientId: idSchema, to: email.optional() })

export const dateRangeSchema = z
  .object({ from: isoDate, to: isoDate })
  .refine((r) => r.from <= r.to, { message: 'from must be before or equal to to', path: ['from'] })
  .refine((r) => daysInRange(r) <= MAX_RANGE_DAYS, { message: 'range too long', path: ['to'] })

/** Crear enlace de reporte: caducidad en días (por defecto 90). */
export const reportLinkInputSchema = z.object({ days: z.int().min(1).max(365).optional() })
