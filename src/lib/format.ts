/** Sustituye `{clave}` en un texto de `src/content` por su valor. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match))
}

const LOCALE_TAGS = { es: 'es-ES', ca: 'ca-ES', en: 'en-GB' } as const

/** Fecha legible según el idioma de la app (en UTC, para que coincida con los datos). */
export function formatDate(iso: string, locale: keyof typeof LOCALE_TAGS): string {
  return new Intl.DateTimeFormat(LOCALE_TAGS[locale], { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(iso))
}

/** Número con separadores del idioma (1.351 / 1,351). */
export function formatNumber(value: number, locale: keyof typeof LOCALE_TAGS): string {
  return new Intl.NumberFormat(LOCALE_TAGS[locale]).format(value)
}

/** Fecha corta para ejes de gráficas (p. ej. "5 dic"). */
export function formatShortDate(day: string, locale: keyof typeof LOCALE_TAGS): string {
  return new Intl.DateTimeFormat(LOCALE_TAGS[locale], { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`))
}

/** Nombre del país en el idioma de la app a partir de su código ISO. */
export function countryName(code: string, locale: keyof typeof LOCALE_TAGS): string {
  try {
    return new Intl.DisplayNames([LOCALE_TAGS[locale]], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}

/** Elige la forma plural del idioma y sustituye `{count}` (y otras claves). */
export function plural(
  forms: { one: string; other: string },
  count: number,
  locale: keyof typeof LOCALE_TAGS,
  values: Record<string, string | number> = {},
): string {
  const form = new Intl.PluralRules(LOCALE_TAGS[locale]).select(count) === 'one' ? forms.one : forms.other
  return fill(form, { count: formatNumber(count, locale), ...values })
}
