import type { z } from 'zod'
import type { deliveryStatus, deviceType } from './primitives'
import type {
  clickEventSchema,
  clientInputSchema,
  clientSchema,
  dateRangeSchema,
  newsBatchInputSchema,
  newsLinkSchema,
  newsLinkUpdateSchema,
  newsMetaSchema,
  reportDeliverySchema,
} from './schemas'
import type { sendReportInputSchema } from './reportSchemas'

/** Tipos compartidos entre frontend y API, derivados de los esquemas zod. */
export type Client = z.infer<typeof clientSchema>
export type ClientInput = z.infer<typeof clientInputSchema>
export type NewsMeta = z.infer<typeof newsMetaSchema>
export type NewsLink = z.infer<typeof newsLinkSchema>
export type NewsBatchInput = z.infer<typeof newsBatchInputSchema>
export type NewsLinkUpdate = z.infer<typeof newsLinkUpdateSchema>
export type ClickEvent = z.infer<typeof clickEventSchema>
export type ReportDelivery = z.infer<typeof reportDeliverySchema>
export type SendReportInput = z.infer<typeof sendReportInputSchema>
export type DateRange = z.infer<typeof dateRangeSchema>
export type DeviceType = z.infer<typeof deviceType>
export type DeliveryStatus = z.infer<typeof deliveryStatus>
