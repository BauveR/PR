import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { content } from '@/content'
import { makeLink } from '@/test/factories'
import { mockFetch } from '@/test/fetch'
import { renderWithProviders } from '@/test/render'
import { NewsLinkEditPage } from './NewsLinkEditPage'

const t = content.es.news.edit
const link = makeLink({ clientId: 'c1aaaa', title: 'Original' })
const routes = (
  <Routes>
    <Route path="/clients/:clientId/news" element={<p>listado de noticias</p>} />
    <Route path="/clients/:clientId/news/:linkId/edit" element={<NewsLinkEditPage />} />
  </Routes>
)

describe('NewsLinkEditPage', () => {
  it('carga la noticia, guarda con PATCH y vuelve al listado', async () => {
    const fetchMock = mockFetch({ [`GET /api/links/${link.id}`]: { body: link }, [`PATCH /api/links/${link.id}`]: { body: link } })
    renderWithProviders(routes, { route: `/clients/c1aaaa/news/${link.id}/edit` })
    expect(screen.getByRole('heading', { level: 1, name: t.title })).toBeInTheDocument()
    expect(await screen.findByDisplayValue('Original')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: t.save }))
    expect(await screen.findByText('listado de noticias')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(`/api/links/${link.id}`, expect.objectContaining({ method: 'PATCH' }))
  })

  it('cancelar vuelve sin guardar', async () => {
    mockFetch({ [`GET /api/links/${link.id}`]: { body: link } })
    renderWithProviders(routes, { route: `/clients/c1aaaa/news/${link.id}/edit` })
    await userEvent.click(await screen.findByRole('button', { name: t.cancel }))
    expect(await screen.findByText('listado de noticias')).toBeInTheDocument()
  })
})
