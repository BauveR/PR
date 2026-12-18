import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { adminSession, mockFetch } from '@/test/fetch'
import { renderWithProviders } from '@/test/render'
import { AppLayout } from './AppLayout'

const t = content.es

function renderLayout() {
  return renderWithProviders(
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<p>contenido</p>} />
      </Route>
      <Route path="/login" element={<p>pantalla de login</p>} />
    </Routes>,
  )
}

describe('AppLayout', () => {
  it('tiene SkipLink al contenido principal, navegación y es accesible', async () => {
    const { container } = renderLayout()
    expect(screen.getByRole('link', { name: t.layout.skipLink })).toHaveAttribute('href', '#main')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main')
    expect(screen.getByRole('link', { name: t.layout.clients })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: t.layout.darkMode })).toBeInTheDocument()
    expect(screen.getByTestId('ink-background')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('cerrar sesión llama a la API y vuelve al login', async () => {
    const fetchMock = mockFetch({ ...adminSession, 'DELETE /api/session': { status: 204 } })
    renderLayout()
    await userEvent.click(screen.getByRole('button', { name: t.layout.logout }))
    expect(await screen.findByText('pantalla de login')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('/api/session', expect.objectContaining({ method: 'DELETE' }))
  })
})
