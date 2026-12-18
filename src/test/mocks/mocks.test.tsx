import { render, screen } from '@testing-library/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { Bar, BarChart, ResponsiveContainer } from 'recharts'

describe('mocks globales', () => {
  it('simula matchMedia, IntersectionObserver y ResizeObserver', () => {
    expect(window.matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(false)
    expect(() => new IntersectionObserver(() => undefined).observe(document.body)).not.toThrow()
    expect(() => new ResizeObserver(() => undefined).observe(document.body)).not.toThrow()
  })

  it('simula gsap, ScrollTrigger y Lenis', () => {
    const lenis = new Lenis()
    lenis.scrollTo(0, { immediate: true })
    gsap.ticker.lagSmoothing(0)
    ScrollTrigger.refresh()
    expect(lenis.scrollTo).toHaveBeenCalledWith(0, { immediate: true })
    expect(gsap.ticker.lagSmoothing).toHaveBeenCalledWith(0)
    expect(ScrollTrigger.refresh).toHaveBeenCalled()
  })

  it('renderiza gráficas dentro de ResponsiveContainer con tamaño fijo', () => {
    const { container } = render(
      <ResponsiveContainer>
        <BarChart data={[{ v: 1 }]} accessibilityLayer>
          <Bar dataKey="v" name="clics" />
        </BarChart>
      </ResponsiveContainer>,
    )
    expect(container.querySelector('svg')).toHaveAttribute('width', '800')
    expect(screen.getByRole('application')).toBeInTheDocument()
  })
})
