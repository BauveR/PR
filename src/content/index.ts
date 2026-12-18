import { ca } from './ca'
import { en } from './en'
import { es } from './es'
import type { AppContent, Locale } from './types'

export const content: Record<Locale, AppContent> = { es, ca, en }
export const defaultLocale: Locale = 'es'
