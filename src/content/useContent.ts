import { createContext, useContext } from 'react'
import { content, defaultLocale } from './index'
import type { AppContent, Locale } from './types'

/** Idioma activo. Sin provider se usa el idioma por defecto (ES). */
export const LocaleContext = createContext<Locale>(defaultLocale)

export function useLocale(): Locale {
  return useContext(LocaleContext)
}

export function useContent(): AppContent {
  return content[useContext(LocaleContext)]
}
