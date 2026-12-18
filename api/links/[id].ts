import { newsLinkUpdateSchema } from '../../shared/schemas'
import type { NewsLink, NewsMeta } from '../../shared/types'
import { utmFor } from '../../shared/utm'
import { handler, HttpError, json, readJson } from '../_lib/http'
import { pathParam } from '../_lib/params'
import { requireAdmin } from '../_lib/session'
import { getStorage, type Storage } from '../_lib/storage'

// Un cuerpo JSON no puede traer `undefined`: los campos ausentes simplemente no están
type Changes = { [K in keyof NewsMeta]?: Exclude<NewsMeta[K], undefined> }

/** GET: ver una noticia · PATCH: corregir sus datos a mano (título, medio, fecha, imagen, UTM). */
export function createLinkHandlers(storage: () => Storage = getStorage) {
  const find = async (request: Request): Promise<NewsLink> => {
    const link = await storage().getLink(pathParam(request, 'id'))
    if (!link) throw new HttpError(404, 'not_found')
    return link
  }
  return {
    GET: handler(async (request) => {
      requireAdmin(request)
      return json(await find(request))
    }),
    PATCH: handler(async (request) => {
      requireAdmin(request)
      const current = await find(request)
      const { utmCampaign, ...changes } = await readJson(request, newsLinkUpdateSchema)
      const { utm, ...rest } = { ...current, ...(changes as Changes) }
      const campaign = utmCampaign === undefined ? utm?.campaign : utmCampaign
      const updated: NewsLink = { ...rest, ...(campaign ? { utm: utmFor(rest.outlet, campaign) } : {}) }
      await storage().saveLink(updated)
      return json(updated)
    }),
  }
}

export const { GET, PATCH } = createLinkHandlers()
