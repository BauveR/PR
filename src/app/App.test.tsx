import { render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { anonymousSession, mockFetch } from '@/test/fetch'
import { App } from './App'
import { AppProviders } from './AppProviders'

describe('App', () => {
  it('sin sesión muestra el acceso de administración sin problemas de accesibilidad', async () => {
    mockFetch(anonymousSession)
    const { container } = render(<App />, { wrapper: AppProviders })
    expect(await screen.findByRole('heading', { level: 1, name: content.es.auth.title })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
