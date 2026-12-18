import { screen } from '@testing-library/react'
import { content } from '@/content'
import { makeClient } from '@/test/factories'
import { adminSession, anonymousSession, mockFetch } from '@/test/fetch'
import { renderWithProviders } from '@/test/render'
import { AppRoutes } from './AppRoutes'

const t = content.es

describe('AppRoutes', () => {
  it('redirige al login si no hay sesión', async () => {
    mockFetch(anonymousSession)
    renderWithProviders(<AppRoutes />, { route: '/' })
    expect(await screen.findByRole('heading', { name: t.auth.title })).toBeInTheDocument()
  })

  it('con sesión muestra los clientes dentro del layout', async () => {
    mockFetch(adminSession)
    renderWithProviders(<AppRoutes />, { route: '/' })
    expect(await screen.findByRole('heading', { name: t.clients.title })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: t.layout.mainNav })).toBeInTheDocument()
  })

  it('carga el dashboard del cliente de forma diferida', async () => {
    mockFetch({ ...adminSession, 'GET /api/clients/c1': { body: makeClient({ id: 'c1', name: 'Acme' }) } })
    renderWithProviders(<AppRoutes />, { route: '/clients/c1' })
    expect(await screen.findByRole('heading', { level: 1, name: 'Panel de Acme' })).toBeInTheDocument()
  })

  it('el reporte es público y se carga de forma diferida', async () => {
    mockFetch({ ...anonymousSession, 'GET /api/reports/c1?token=t': { status: 404 } })
    renderWithProviders(<AppRoutes />, { route: '/report/c1?token=t' })
    expect(await screen.findByRole('heading', { name: t.report.invalid.title })).toBeInTheDocument()
  })

  it('muestra la página 404 en rutas desconocidas', async () => {
    renderWithProviders(<AppRoutes />, { route: '/no-existe' })
    expect(await screen.findByRole('heading', { name: t.notFound.title })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: t.notFound.backHome })).toHaveAttribute('href', '/')
  })
})
