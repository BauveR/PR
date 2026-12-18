/** Sustituye `{clave}` en un texto de `src/content` por su valor. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match))
}

const LOCALE_TAGS = { es: 'es-ES', ca: 'ca-ES', en: 'en-GB' } as const

/** Fecha legible según el idioma de la app (en UTC, para que coincida con los datos). */
export function formatDate(iso: string, locale: keyof typeof LOCALE_TAGS): string {
  return new Intl.DateTimeFormat(LOCALE_TAGS[locale], { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(iso))
}
