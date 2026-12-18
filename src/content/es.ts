import { dashboardES } from './dashboard.es'
import { reportES } from './report.es'
import { newsES } from './news.es'
import type { AppContent } from './types'

export const es: AppContent = {
  app: { name: 'PR Monitor', tagline: 'Mide el impacto de las noticias de tus clientes' },
  layout: { skipLink: 'Saltar al contenido', mainNav: 'Navegación principal', clients: 'Clientes', logout: 'Cerrar sesión', darkMode: 'Modo oscuro' },
  auth: {
    title: 'Acceso de administración',
    intro: 'Introduce la contraseña de la agencia para gestionar clientes y reportes.',
    passwordLabel: 'Contraseña',
    submit: 'Entrar',
    submitting: 'Entrando…',
    checking: 'Comprobando sesión…',
    errors: {
      invalidCredentials: 'La contraseña no es correcta.',
      generic: 'No se ha podido iniciar sesión. Inténtalo de nuevo.',
    },
  },
  common: {
    demoBadge: 'Datos de ejemplo',
    loading: 'Cargando…',
    loadError: 'No se han podido cargar los datos.',
    retry: 'Reintentar',
    optional: 'opcional',
  },
  clients: {
    title: 'Clientes',
    intro: 'Gestiona los clientes de la agencia y sus noticias.',
    newClient: 'Nuevo cliente',
    empty: 'Todavía no hay clientes. Crea el primero para empezar a registrar noticias.',
    edit: 'Editar',
    editLabel: 'Editar {name}',
    news: 'Noticias',
    newsLabel: 'Noticias de {name}',
    dashboard: 'Panel',
    dashboardLabel: 'Panel de {name}',
    form: {
      newTitle: 'Nuevo cliente',
      editTitle: 'Editar cliente',
      name: 'Nombre',
      reportEmail: 'Email para el reporte',
      reportEmailHint: 'A esta dirección se envía el enlace del reporte.',
      brandColor: 'Color de marca',
      logoUrl: 'URL del logo',
      logoUrlHint: 'Dirección https de una imagen.',
      save: 'Guardar',
      saving: 'Guardando…',
      cancel: 'Cancelar',
      errors: {
        name: 'Escribe un nombre de hasta 120 caracteres.',
        reportEmail: 'Escribe un email válido.',
        brandColor: 'Elige un color en formato #RRGGBB.',
        logoUrl: 'Escribe una URL http o https válida.',
        generic: 'No se ha podido guardar. Inténtalo de nuevo.',
      },
    },
  },
  news: newsES,
  dashboard: dashboardES,
  report: reportES,
  notFound: { title: 'Página no encontrada', body: 'La dirección no existe o ha cambiado.', backHome: 'Volver al inicio' },
}
