import { renderHook, screen, waitFor } from '@testing-library/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import type { ReactNode } from 'react'
import { axe } from 'vitest-axe'
import { REDUCED_MOTION_QUERY } from '@/hooks/useMediaQuery'
import { mockMediaQueries } from '@/test/media'
import { renderWithProviders } from '@/test/render'
import { ScrollProvider } from './ScrollProvider'
import { useScroll } from './scrollContext'
import { scrollState } from './scrollState'

const wrapper = ({ children }: { children: ReactNode }) => <ScrollProvider>{children}</ScrollProvider>
const lenisInstance = () => vi.mocked(Lenis).mock.results[0]?.value as Lenis

describe('ScrollProvider', () => {
  it('renderiza su contenido sin problemas de accesibilidad', async () => {
    const { container } = renderWithProviders(<p>contenido</p>)
    expect(screen.getByText('contenido')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('monta Lenis con el ticker de gsap y scroll nativo en táctil', async () => {
    const { unmount } = renderHook(() => useScroll(), { wrapper })
    await waitFor(() => expect(Lenis).toHaveBeenCalledWith({ autoRaf: false, syncTouch: false }))
    expect(gsap.ticker.add).toHaveBeenCalledTimes(1)
    expect(gsap.ticker.lagSmoothing).toHaveBeenCalledWith(0)
    unmount()
    expect(gsap.ticker.remove).toHaveBeenCalled()
    expect(lenisInstance().destroy).toHaveBeenCalled()
  })

  it('actualiza scrollState y ScrollTrigger en cada scroll', async () => {
    renderHook(() => useScroll(), { wrapper })
    await waitFor(() => expect(Lenis).toHaveBeenCalled())
    const onScroll = vi.mocked(lenisInstance().on).mock.calls[0]?.[1] as (l: unknown) => void
    onScroll({ scroll: 120, progress: 0.5, velocity: 3, direction: 1 })
    expect(scrollState).toEqual({ y: 120, progress: 0.5, velocity: 3, direction: 1 })
    expect(ScrollTrigger.update).toHaveBeenCalled()
  })

  it('scrollToTop usa Lenis al instante y recalcula ScrollTrigger', async () => {
    const { result } = renderHook(() => useScroll(), { wrapper })
    await waitFor(() => expect(Lenis).toHaveBeenCalled())
    result.current.scrollToTop()
    expect(lenisInstance().scrollTo).toHaveBeenCalledWith(0, { immediate: true })
    expect(ScrollTrigger.refresh).toHaveBeenCalled()
  })

  it('con movimiento reducido no carga Lenis y usa el scroll nativo', async () => {
    mockMediaQueries([REDUCED_MOTION_QUERY])
    const { result } = renderHook(() => useScroll(), { wrapper })
    expect(result.current.reducedMotion).toBe(true)
    result.current.scrollToTop()
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
    await new Promise((r) => setTimeout(r, 0))
    expect(Lenis).not.toHaveBeenCalled()
  })

  it('en el reporte público no carga Lenis', async () => {
    window.history.pushState({}, '', '/report/c1?token=x')
    renderHook(() => useScroll(), { wrapper })
    await new Promise((r) => setTimeout(r, 0))
    expect(Lenis).not.toHaveBeenCalled()
    window.history.pushState({}, '', '/')
  })

  it('useScroll falla fuera del provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => renderHook(() => useScroll())).toThrow(/ScrollProvider/)
  })
})
