import { screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { makeClient } from '@/test/factories'
import { mockFetch } from '@/test/fetch'
import { renderWithProviders } from '@/test/render'
import { ClientsPage } from './ClientsPage'

const t = content.es.clients

describe('ClientsPage', () => {
  it('carga y muestra los clientes con acceso a crear uno nuevo', async () => {
    mockFetch({ 'GET /api/clients': { body: [makeClient({ name: 'Acme' })] } })
    const { container } = renderWithProviders(<ClientsPage />)
    expect(screen.getByRole('heading', { level: 1, name: t.title })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Acme' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: t.newClient })).toHaveAttribute('href', '/clients/new')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('sin clientes muestra un mensaje para empezar', async () => {
    mockFetch({ 'GET /api/clients': { body: [] } })
    renderWithProviders(<ClientsPage />)
    expect(await screen.findByText(t.empty)).toBeInTheDocument()
  })
})
