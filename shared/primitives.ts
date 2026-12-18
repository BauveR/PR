import { z } from 'zod'
import { isPublicHostname } from './publicHost'

/** Piezas reutilizables de validación (límites de longitud incluidos). */
export const idSchema = z.string().regex(/^[A-Za-z0-9_-]{6,32}$/)
export const slugSchema = z.string().regex(/^[A-Za-z0-9]{6,16}$/)
export const isoDateTime = z.iso.datetime()
export const isoDate = z.iso.date()

export const httpUrl = z
  .url({ protocol: /^https?$/ })
  .max(2048)

/** URL de una noticia: http/https en un dominio público (sin IPs, localhost ni dominios internos). */
export const newsUrl = httpUrl.refine((value) => URL.canParse(value) && isPublicHostname(new URL(value).hostname), {
  message: 'private_host',
})

export const email = z.email().max(254)
export const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/)
export const shortText = (max: number) => z.string().trim().min(1).max(max)
export const countryCode = z.string().regex(/^[A-Z]{2}$/)
export const deviceType = z.enum(['mobile', 'tablet', 'desktop', 'bot'])
export const deliveryStatus = z.enum(['sent', 'simulated', 'failed'])
