import type { ClickEvent, Client, NewsLink, ReportDelivery } from '@shared/types'

/** Factorías de datos para tests. Cada llamada genera ids únicos. */
let seq = 0
const next = (prefix: string) => `${prefix}_${String(++seq).padStart(4, '0')}`
const NOW = '2026-12-18T10:00:00.000Z'

export function makeClient(overrides: Partial<Client> = {}): Client {
  return {
    id: next('client'),
    name: 'Acme',
    brandColor: '#3355ff',
    reportEmail: 'prensa@acme.example',
    demo: false,
    reportTokenVersion: 1,
    createdAt: NOW,
    ...overrides,
  }
}

export function makeLink(overrides: Partial<NewsLink> = {}): NewsLink {
  const id = next('link')
  return {
    id,
    clientId: 'client_0000',
    slug: `s${id.replace(/\D/g, '')}abcd`,
    url: 'https://diario.example/noticia',
    title: 'Acme abre oficina',
    outlet: 'Diario Ejemplo',
    demo: false,
    createdAt: NOW,
    ...overrides,
  }
}

export function makeClick(overrides: Partial<ClickEvent> = {}): ClickEvent {
  return { linkId: 'link_0000', clientId: 'client_0000', at: NOW, device: 'desktop', ...overrides }
}

export function makeDelivery(overrides: Partial<ReportDelivery> = {}): ReportDelivery {
  return {
    id: next('deliv'),
    clientId: 'client_0000',
    to: 'prensa@acme.example',
    at: NOW,
    status: 'simulated',
    ...overrides,
  }
}
