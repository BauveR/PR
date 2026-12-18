import { renderHook } from '@testing-library/react'
import { useLightDocument } from './useLightDocument'

describe('useLightDocument', () => {
  it('quita el modo oscuro mientras está montado y lo devuelve al salir', () => {
    document.documentElement.classList.add('dark')
    const { unmount } = renderHook(() => useLightDocument())
    expect(document.documentElement).not.toHaveClass('dark')
    unmount()
    expect(document.documentElement).toHaveClass('dark')
  })

  it('no activa el modo oscuro si no lo estaba', () => {
    renderHook(() => useLightDocument()).unmount()
    expect(document.documentElement).not.toHaveClass('dark')
  })
})
