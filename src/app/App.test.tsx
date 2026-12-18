import { render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { App } from './App'

describe('App', () => {
  it('muestra el nombre de la app como encabezado principal', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: content.es.app.name })).toBeInTheDocument()
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<App />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
