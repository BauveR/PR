import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useContent } from '@/content/useContent'
import { useSession } from './sessionContext'

/** Protege rutas de administración en la UI. La API lo vuelve a comprobar en el servidor. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useSession()
  const location = useLocation()
  const t = useContent().auth

  if (status === 'loading') {
    return (
      <p role="status" className="p-8 text-center text-ink-muted dark:text-paper/80">
        {t.checking}
      </p>
    )
  }
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}
