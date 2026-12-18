import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { content } from '@/content'
import { makeClient } from '@/test/factories'
import { mockFetch } from '@/test/fetch'
import { renderWithProviders } from '@/test/render'
import { ClientFormPage } from './ClientFormPage'

const t = content.es.clients.form
const client = makeClient({ name: 'Acme', logoUrl: 'https://cdn.example/l.png' })
const routes = (
  <Routes>
    <Route path="/" element={<p>listado</p>} />
    <Route path="/clients/new" element={<ClientFormPage />} />
    <Route path="/clients/:clientId/edit" element={<ClientFormPage />} />
  </Routes>
)

describe('ClientFormPage', () => {
  it('crea un cliente y vuelve al listado', async () => {
    const fetchMock = mockFetch({ 'POST /api/clients': { status: 201, body: client } })
    renderWithProviders(routes, { route: '/clients/new' })
    expect(screen.getByRole('heading', { level: 1, name: t.newTitle })).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText(t.name), 'Acme')
    await userEvent.type(screen.getByLabelText(t.reportEmail), 'a@acme.example')
    await userEvent.click(screen.getByRole('button', { name: t.save }))
    expect(await screen.findByText('listado')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('/api/clients', expect.objectContaining({ method: 'POST' }))
  })

  it('carga el cliente, guarda los cambios con PUT y permite cancelar', async () => {
    const fetchMock = mockFetch({
      [`GET /api/clients/${client.id}`]: { body: client },
      [`PUT /api/clients/${client.id}`]: { body: client },
    })
    renderWithProviders(routes, { route: `/clients/${client.id}/edit` })
    expect(await screen.findByDisplayValue('Acme')).toBeInTheDocument()
    expect(screen.getByDisplayValue(client.logoUrl ?? '')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: t.save }))
    expect(await screen.findByText('listado')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(`/api/clients/${client.id}`, expect.objectContaining({ method: 'PUT' }))
  })

  it('cancelar vuelve al listado sin guardar', async () => {
    renderWithProviders(routes, { route: '/clients/new' })
    await userEvent.click(screen.getByRole('button', { name: t.cancel }))
    expect(await screen.findByText('listado')).toBeInTheDocument()
  })
})
