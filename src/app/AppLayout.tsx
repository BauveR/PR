import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { AnimatedBackground } from '@/components/AnimatedBackground'
import { SkipLink } from '@/components/SkipLink'
import { ThemeToggle } from '@/components/ThemeToggle'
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
      <AnimatedBackground />
      <header className="sticky top-3 z-20 mx-auto mt-3 max-w-6xl px-3">
        <div className="glass flex flex-wrap items-center justify-between gap-2 rounded-control px-4 py-2">
          <Link to="/" className="font-display text-xl font-semibold">
            {t.app.name}
          </Link>
          <nav aria-label={t.layout.mainNav}>
            <NavLink to="/" end className="rounded-control px-3 py-1.5 aria-[current=page]:font-semibold">
              {t.layout.clients}
            </NavLink>
          </nav>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button type="button" onClick={() => void onLogout()} className="rounded-control px-3 py-1.5 text-sm font-medium hover:bg-white/40 dark:hover:bg-white/10">
              {t.layout.logout}
            </button>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-16 pt-8 outline-none">
        <Outlet />
      </main>
    </>
  )
}
