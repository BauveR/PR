import { act, render, screen } from '@testing-library/react'
import { AnimatedBackground } from './AnimatedBackground'

const setVisibility = (state: DocumentVisibilityState) => {
  Object.defineProperty(document, 'visibilityState', { value: state, configurable: true })
  act(() => void document.dispatchEvent(new Event('visibilitychange')))
}

describe('AnimatedBackground', () => {
  afterEach(() => setVisibility('visible'))

  it('es decorativo (oculto a lectores de pantalla) y se pausa con la pestaña oculta', () => {
    render(<AnimatedBackground />)
    const bg = screen.getByTestId('ink-background')
    expect(bg).toHaveAttribute('aria-hidden', 'true')
    expect(bg).toHaveAttribute('data-paused', 'false')
    setVisibility('hidden')
    expect(bg).toHaveAttribute('data-paused', 'true')
    setVisibility('visible')
    expect(bg).toHaveAttribute('data-paused', 'false')
  })
})
