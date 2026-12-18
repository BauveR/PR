import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { apiFetch } from '@/lib/api'
import { adminSession, anonymousSession, mockFetch } from '@/test/fetch'
import { SessionProvider } from './SessionProvider'
import { useSession } from './sessionContext'

const wrapper = ({ children }: { children: ReactNode }) => <SessionProvider>{children}</SessionProvider>

describe('SessionProvider', () => {
  it('consulta la sesión al montar', async () => {
    mockFetch(adminSession)
    const { result } = renderHook(() => useSession(), { wrapper })
    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('authenticated'))
  })

  it('si la API falla trata la sesión como anónima', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')))
    const { result } = renderHook(() => useSession(), { wrapper })
    await waitFor(() => expect(result.current.status).toBe('anonymous'))
  })

  it('login y logout actualizan el estado', async () => {
    mockFetch({ ...anonymousSession, 'POST /api/session': { status: 204 }, 'DELETE /api/session': { status: 204 } })
    const { result } = renderHook(() => useSession(), { wrapper })
    await waitFor(() => expect(result.current.status).toBe('anonymous'))
    await act(() => result.current.login('clave'))
    expect(result.current.status).toBe('authenticated')
    await act(() => result.current.logout())
    expect(result.current.status).toBe('anonymous')
  })

  it('vuelve a anónimo si la API avisa de que la sesión ha caducado', async () => {
    mockFetch({ ...adminSession, 'GET /api/clients': { status: 401, body: { error: 'unauthorized' } } })
    const { result } = renderHook(() => useSession(), { wrapper })
    await waitFor(() => expect(result.current.status).toBe('authenticated'))
    await act(() => apiFetch('/api/clients').catch(() => undefined))
    expect(result.current.status).toBe('anonymous')
  })

  it('useSession falla fuera del provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => renderHook(() => useSession())).toThrow(/SessionProvider/)
  })
})
