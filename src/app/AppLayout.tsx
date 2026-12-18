import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { SkipLink } from '@/components/SkipLink'
import { useContent } from '@/content/useContent'
import { useSession } from '@/features/auth/sessionContext'
import { useScroll } from './scroll/scrollContext'

/** Layout de las páginas de administración: SkipLink, cabecera y contenido. */
export function AppLayout() {
  const t = useContent()
  const { logout } = useSession()
  const { scrollToTop } = useScroll()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  // Al cambiar de ruta: arriba al instante y recalcular ScrollTrigger
  useEffect(() => scrollToTop(), [pathname, scrollToTop])

  async function onLogout() {
    await logout()
    await navigate('/login', { replace: true })
  }

  return (
    <>
      <SkipLink targetId="main">{t.layout.skipLink}</SkipLink>
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link to="/" className="text-lg font-semibold tracking-tight">
          {t.app.name}
        </Link>
        <nav aria-label={t.layout.mainNav}>
          <NavLink to="/" end className="rounded-lg px-3 py-1.5 aria-[current=page]:font-semibold">
            {t.layout.clients}
          </NavLink>
        </nav>
        <button type="button" onClick={() => void onLogout()} className="rounded-lg px-3 py-1.5 underline-offset-4 hover:underline">
          {t.layout.logout}
        </button>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-16 outline-none">
        <Outlet />
      </main>
    </>
  )
}
