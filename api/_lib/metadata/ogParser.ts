import type { NewsMeta } from '../../../shared/types'

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

/** Decodifica entidades HTML. El resultado se muestra siempre como texto, nunca como HTML. */
export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code.startsWith('#')) {
      const n = code[1]?.toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10)
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : match
    }
    return ENTITIES[code.toLowerCase()] ?? match
  })
}

const clean = (text: string, max: number) => decodeEntities(text).replace(/\s+/g, ' ').trim().slice(0, max)

/** Lee las etiquetas <meta> (property, name o itemprop → content). Gana la primera. */
export function readMetaTags(html: string): Map<string, string> {
  const tags = new Map<string, string>()
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = new Map<string, string>()
    for (const m of tag.matchAll(/([a-z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) {
      attrs.set((m[1] ?? '').toLowerCase(), m[2] ?? m[3] ?? m[4] ?? '')
    }
    const key = (attrs.get('property') ?? attrs.get('name') ?? attrs.get('itemprop'))?.toLowerCase()
    const content = attrs.get('content')
    if (key && content && !tags.has(key)) tags.set(key, content)
  }
  return tags
}

const toIsoDate = (value: string | undefined) => {
  const time = value ? Date.parse(value) : NaN
  return Number.isNaN(time) ? undefined : new Date(time).toISOString()
}

const toImageUrl = (value: string | undefined, base: string) => {
  if (!value) return undefined
  try {
    const url = new URL(decodeEntities(value.trim()), base)
    return ['http:', 'https:'].includes(url.protocol) && url.href.length <= 2048 ? url.href : undefined
  } catch {
    return undefined
  }
}

/** Título, medio, fecha e imagen a partir de Open Graph (con alternativas razonables). */
export function extractNewsMeta(html: string, pageUrl: string): Partial<NewsMeta> & { outlet: string } {
  const meta = readMetaTags(html)
  const first = (...keys: string[]) => keys.map((k) => meta.get(k)).find(Boolean)
  const title = first('og:title', 'twitter:title') ?? /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1]
  const outlet = first('og:site_name', 'application-name')
  const publishedAt = toIsoDate(first('article:published_time', 'og:published_time', 'datepublished', 'date', 'parsely-pub-date'))
  const imageUrl = toImageUrl(first('og:image:secure_url', 'og:image', 'twitter:image'), pageUrl)
  const cleanTitle = title ? clean(title, 300) : ''
  return {
    outlet: (outlet && clean(outlet, 120)) || new URL(pageUrl).hostname.replace(/^www\./, ''),
    ...(cleanTitle ? { title: cleanTitle } : {}),
    ...(publishedAt ? { publishedAt } : {}),
    ...(imageUrl ? { imageUrl } : {}),
  }
}
