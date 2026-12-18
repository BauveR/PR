import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { ThemeProvider, THEME_KEY } from '@/app/theme/ThemeProvider'
import { content } from '@/content'
import { mockMediaQueries } from '@/test/media'
import { ThemeToggle } from './ThemeToggle'

const renderToggle = () => render(<ThemeToggle />, { wrapper: ThemeProvider })
const toggle = () => screen.getByRole('button', { name: content.es.layout.darkMode })

describe('ThemeToggle', () => {
  it('cambia a modo oscuro, lo indica con aria-pressed y lo recuerda', async () => {
    const { container } = renderToggle()
    expect(toggle()).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(toggle())
    expect(toggle()).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem(THEME_KEY)).toBe('dark')
    await userEvent.click(toggle())
    expect(document.documentElement).not.toHaveClass('dark')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('respeta la preferencia del sistema y la elección guardada', () => {
    mockMediaQueries(['(prefers-color-scheme: dark)'])
    const { unmount } = renderToggle()
    expect(toggle()).toHaveAttribute('aria-pressed', 'true')
    unmount()
    localStorage.setItem(THEME_KEY, 'light')
    renderToggle()
    expect(toggle()).toHaveAttribute('aria-pressed', 'false')
  })

  it('useTheme exige el provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => render(<ThemeToggle />)).toThrow(/ThemeProvider/)
  })
})
