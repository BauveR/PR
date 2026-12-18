import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { content } from '@/content'
import { adminSession, anonymousSession, mockFetch } from '@/test/fetch'
import { renderWithProviders } from '@/test/render'
import { RequireAuth } from './RequireAuth'

const routes = (
  <Routes>
    <Route path="/privado" element={<RequireAuth>{<p>secreto</p>}</RequireAuth>} />
    <Route path="/login" element={<p>login</p>} />
  </Routes>
)

describe('RequireAuth', () => {
  it('mientras comprueba la sesión lo anuncia con role=status', () => {
    renderWithProviders(routes, { route: '/privado' })
    expect(screen.getByRole('status')).toHaveTextContent(content.es.auth.checking)
  })

  it('sin sesión redirige al login', async () => {
    mockFetch(anonymousSession)
    renderWithProviders(routes, { route: '/privado' })
    expect(await screen.findByText('login')).toBeInTheDocument()
    expect(screen.queryByText('secreto')).not.toBeInTheDocument()
  })

  it('con sesión muestra el contenido', async () => {
    mockFetch(adminSession)
    renderWithProviders(routes, { route: '/privado' })
    expect(await screen.findByText('secreto')).toBeInTheDocument()
  })
})
