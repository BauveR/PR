import type { ClickEvent, Client, DateRange, NewsLink, ReportDelivery } from '../../../shared/types'

/**
 * Acceso a datos. La UI y las funciones de la API dependen solo de esta interfaz
 * (DIP): Memory en tests, JSON en local y Redis en producción.
 */
export interface Storage {
  listClients(): Promise<Client[]>
  getClient(id: string): Promise<Client | null>
  saveClient(client: Client): Promise<void>
  /** Borra el cliente y en cascada sus noticias, clics y envíos. */
  deleteClient(id: string): Promise<void>

  listLinks(clientId: string): Promise<NewsLink[]>
  getLink(id: string): Promise<NewsLink | null>
  getLinkBySlug(slug: string): Promise<NewsLink | null>
  saveLink(link: NewsLink): Promise<void>

  addClick(click: ClickEvent): Promise<void>
  /** Inserción en bloque (seed): una sola escritura por cliente. */
  addClicks(clicks: ClickEvent[]): Promise<void>
  listClicks(clientId: string, range?: DateRange): Promise<ClickEvent[]>

  addDelivery(delivery: ReportDelivery): Promise<void>
  listDeliveries(clientId?: string): Promise<ReportDelivery[]>
}

/** Forma del documento que guardan Memory y JSON. */
export interface Db {
  clients: Client[]
  links: NewsLink[]
  clicks: ClickEvent[]
  deliveries: ReportDelivery[]
}

export const emptyDb = (): Db => ({ clients: [], links: [], clicks: [], deliveries: [] })

/** ¿Está `isoDateTime` dentro del rango de días [from, to], ambos incluidos (UTC)? */
export function inRange(isoDateTime: string, range?: DateRange): boolean {
  if (!range) return true
  const day = isoDateTime.slice(0, 10)
  return day >= range.from && day <= range.to
}
