import { render } from '@testing-library/react'
import gsap from 'gsap'
import { useRef } from 'react'
import { REDUCED_MOTION_QUERY } from '@/hooks/useMediaQuery'
import { mockMediaQueries } from '@/test/media'
import { renderWithProviders } from '@/test/render'
import { revealPresets } from './revealPresets'
import { useScrollReveal } from './useScrollReveal'

function Panels() {
  const ref = useRef<HTMLDivElement>(null)
  useScrollReveal(ref, 'panel')
  return (
    <div ref={ref}>
      <section data-reveal>uno</section>
      <section data-reveal>dos</section>
    </div>
  )
}

describe('useScrollReveal', () => {
  it('anima los elementos [data-reveal] con el preset y lo limpia al desmontar', () => {
    const { unmount } = renderWithProviders(<Panels />)
    const { from, duration } = revealPresets.panel
    expect(gsap.from).toHaveBeenCalledWith(
      '[data-reveal]',
      expect.objectContaining({ ...from, duration, scrollTrigger: expect.objectContaining({ once: true }) }),
    )
    const ctx = vi.mocked(gsap.context).mock.results[0]?.value as gsap.Context
    unmount()
    expect(ctx.revert).toHaveBeenCalled()
  })

  it('con movimiento reducido muestra el estado final sin animar', () => {
    mockMediaQueries([REDUCED_MOTION_QUERY])
    renderWithProviders(<Panels />)
    expect(gsap.from).not.toHaveBeenCalled()
  })

  it('exige estar dentro del ScrollProvider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => render(<Panels />)).toThrow(/ScrollProvider/)
  })
})
