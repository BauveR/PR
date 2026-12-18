import type { NewsMeta } from '../../../shared/types'
import { extractNewsMeta } from './ogParser'
import { safeGet } from './safeGet'

export type FetchedMeta = Partial<NewsMeta> & { outlet: string }

/** Extracción de metadatos de una noticia. Detrás de una interfaz para poder cambiarla (DIP). */
export interface MetadataFetcher {
  fetch(url: string): Promise<FetchedMeta>
}

export function createOgMetadataFetcher(get: typeof safeGet = safeGet): MetadataFetcher {
  return {
    async fetch(url) {
      const page = await get(url)
      return extractNewsMeta(page.body, page.url)
    },
  }
}
