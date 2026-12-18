import { screen } from '@testing-library/react'
import { content } from '@/content'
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

  it('muestra la página 404 en rutas desconocidas', async () => {
    renderWithProviders(<AppRoutes />, { route: '/no-existe' })
    expect(await screen.findByRole('heading', { name: t.notFound.title })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: t.notFound.backHome })).toHaveAttribute('href', '/')
  })
})
