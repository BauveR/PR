import { slugSchema } from '../../shared/primitives'
import { destinationUrl } from '../../shared/utm'
import { buildClick } from '../_lib/buildClick'
import { handler, HttpError } from '../_lib/http'
import { pathParam } from '../_lib/params'
import { getStorage, type Storage } from '../_lib/storage'

const HEADERS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer-when-downgrade' }

/**
 * `/r/{slug}`: redirige (302) SOLO a la URL guardada por un administrador para ese slug.
 * Nunca acepta un destino por parámetro: no es un redireccionador abierto.
 */
export function createRedirectHandlers(storage: () => Storage = getStorage) {
  const resolve = async (request: Request) => {
    const slug = slugSchema.safeParse(pathParam(request, 'slug'))
    const link = slug.success ? await storage().getLinkBySlug(slug.data) : null
    if (!link) throw new HttpError(404, 'not_found')
    const destination = destinationUrl(link)
    if (!/^https?:\/\//i.test(destination)) throw new HttpError(404, 'not_found')
    return { link, destination }
  }
  const redirect = (location: string) => new Response(null, { status: 302, headers: { ...HEADERS, Location: location } })

  return {
    GET: handler(async (request) => {
      const { link, destination } = await resolve(request)
      try {
        await storage().addClick(buildClick(link, request))
      } catch {
        // Si falla el registro del clic, el lector llega igualmente a la noticia
        console.error('[api] click not recorded')
      }
      return redirect(destination)
    }),
    /** Comprobadores de enlaces: redirigen sin contar como clic. */
    HEAD: handler(async (request) => redirect((await resolve(request)).destination)),
  }
}

export const { GET, HEAD } = createRedirectHandlers()
