import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { apiFetch, SESSION_EXPIRED_EVENT } from '@/lib/api'
import { SessionContext, type SessionStatus, type SessionValue } from './sessionContext'

/** Estado de la sesión de administración. La comprobación real se hace siempre en el servidor. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('loading')

  useEffect(() => {
    let active = true
    apiFetch<{ authenticated: boolean }>('/api/session')
      .then((r) => active && setStatus(r.authenticated ? 'authenticated' : 'anonymous'))
      .catch(() => active && setStatus('anonymous'))
    const expire = () => setStatus('anonymous')
    window.addEventListener(SESSION_EXPIRED_EVENT, expire)
    return () => {
      active = false
      window.removeEventListener(SESSION_EXPIRED_EVENT, expire)
    }
  }, [])

  const value = useMemo<SessionValue>(
    () => ({
      status,
      login: async (password) => {
        await apiFetch('/api/session', { method: 'POST', body: { password } })
        setStatus('authenticated')
      },
      logout: async () => {
        await apiFetch('/api/session', { method: 'DELETE' }).catch(() => undefined)
        setStatus('anonymous')
      },
    }),
    [status],
  )

  return <SessionContext value={value}>{children}</SessionContext>
}
