import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { makeClient, makeLink } from '@/test/factories'
import { mockFetch } from '@/test/fetch'
import { renderWithProviders } from '@/test/render'
import { ClientNewsPage } from './ClientNewsPage'

describe('ClientNewsPage', () => {
  it('muestra el cliente, el formulario de alta y sus noticias', async () => {
    const client = makeClient({ name: 'Acme' })
    mockFetch({
      [`GET /api/clients/${client.id}`]: { body: client },
      [`GET /api/links?clientId=${client.id}`]: { body: [makeLink({ clientId: client.id, title: 'Acme crece' })] },
    })
    const { container } = renderWithProviders(
      <Routes>
        <Route path="/clients/:clientId/news" element={<ClientNewsPage />} />
      </Routes>,
      { route: `/clients/${client.id}/news` },
    )
    expect(await screen.findByRole('heading', { level: 1, name: 'Noticias de Acme' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: content.es.news.add.title })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /^Acme crece/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: content.es.news.back })).toHaveAttribute('href', '/')
    expect(await axe(container)).toHaveNoViolations()
  })
})
