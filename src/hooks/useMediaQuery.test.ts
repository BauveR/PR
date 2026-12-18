import { act, renderHook } from '@testing-library/react'
import { mockMediaQueries } from '@/test/media'
import { REDUCED_MOTION_QUERY, useMediaQuery, usePrefersReducedMotion } from './useMediaQuery'

describe('useMediaQuery', () => {
  it('devuelve si la media query coincide', () => {
    mockMediaQueries(['(min-width: 768px)'])
    expect(renderHook(() => useMediaQuery('(min-width: 768px)')).result.current).toBe(true)
    expect(renderHook(() => useMediaQuery('(min-width: 1200px)')).result.current).toBe(false)
  })

  it('se actualiza cuando cambia la preferencia del usuario', () => {
    const media = mockMediaQueries()
    const { result } = renderHook(() => usePrefersReducedMotion())
    expect(result.current).toBe(false)
    act(() => media.change(REDUCED_MOTION_QUERY, true))
    expect(result.current).toBe(true)
  })
})
