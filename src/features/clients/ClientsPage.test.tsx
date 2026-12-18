import { screen } from '@testing-library/react'
import { content } from '@/content'
import { renderWithProviders } from '@/test/render'
import { ClientsPage } from './ClientsPage'

describe('ClientsPage', () => {
  it('muestra el título de la sección', () => {
    renderWithProviders(<ClientsPage />)
    expect(screen.getByRole('heading', { level: 1, name: content.es.clients.title })).toBeInTheDocument()
  })
})
