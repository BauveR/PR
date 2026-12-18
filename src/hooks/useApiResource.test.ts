import { act, renderHook, waitFor } from '@testing-library/react'
import { mockFetch } from '@/test/fetch'
import { useApiResource } from './useApiResource'

describe('useApiResource', () => {
  it('pasa de cargando a listo con los datos', async () => {
    mockFetch({ 'GET /api/x': { body: [1, 2] } })
    const { result } = renderHook(() => useApiResource<number[]>('/api/x'))
    expect(result.current.state.status).toBe('loading')
    await waitFor(() => expect(result.current.state).toEqual({ status: 'ready', data: [1, 2] }))
  })

  it('expone el error y reload vuelve a pedir el recurso', async () => {
    let calls = 0
    mockFetch({ 'GET /api/x': () => (++calls === 1 ? { status: 500 } : { body: 'ok' }) })
    const { result } = renderHook(() => useApiResource<string>('/api/x'))
    await waitFor(() => expect(result.current.state.status).toBe('error'))
    act(() => result.current.reload())
    expect(result.current.state.status).toBe('loading')
    await waitFor(() => expect(result.current.state).toEqual({ status: 'ready', data: 'ok' }))
  })

  it('sin ruta no hace ninguna petición', () => {
    const fetchMock = mockFetch({})
    renderHook(() => useApiResource(null))
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
