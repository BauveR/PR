import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { RouteFallback } from './RouteFallback'
import { LoginPage } from '@/features/auth/LoginPage'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { ClientFormPage } from '@/features/clients/ClientFormPage'
import { ClientsPage } from '@/features/clients/ClientsPage'
import { ClientNewsPage } from '@/features/news/ClientNewsPage'
import { NewsLinkEditPage } from '@/features/news/NewsLinkEditPage'
import { AppLayout } from './AppLayout'
import { NotFoundPage } from './NotFoundPage'

// Recharts solo se descarga al abrir un dashboard
const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const ReportPage = lazy(() => import('@/features/report/ReportPage').then((m) => ({ default: m.ReportPage })))

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      {/* Público: el acceso lo da el token firmado del enlace, no la sesión */}
      <Route path="/report/:clientId" element={<Suspense fallback={<RouteFallback />}><ReportPage /></Suspense>} />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<ClientsPage />} />
        <Route path="clients/new" element={<ClientFormPage />} />
        <Route path="clients/:clientId" element={<Suspense fallback={<RouteFallback />}><DashboardPage /></Suspense>} />
        <Route path="clients/:clientId/edit" element={<ClientFormPage />} />
        <Route path="clients/:clientId/news" element={<ClientNewsPage />} />
        <Route path="clients/:clientId/news/:linkId/edit" element={<NewsLinkEditPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
