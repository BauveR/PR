import { renderHook, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { renderWithProviders } from '@/test/render'
import { AppProviders } from './AppProviders'
import { useScroll } from './scroll/scrollContext'

describe('AppProviders', () => {
  it('renderiza la app con accesibilidad correcta', async () => {
    const { container } = renderWithProviders(<main>app</main>)
    expect(screen.getByRole('main')).toHaveTextContent('app')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('da acceso al contexto de scroll', () => {
    const { result } = renderHook(() => useScroll(), { wrapper: AppProviders })
    expect(typeof result.current.scrollToTop).toBe('function')
  })
})
