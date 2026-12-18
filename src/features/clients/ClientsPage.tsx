import { useContent } from '@/content/useContent'

/** Listado de clientes (se completa en el siguiente paso). */
export function ClientsPage() {
  const t = useContent().clients
  return <h1 className="text-3xl font-semibold tracking-tight">{t.title}</h1>
}
