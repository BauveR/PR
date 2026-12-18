import type { AppContent } from './types'

export const es: AppContent = {
  app: { name: 'PR Monitor', tagline: 'Mide el impacto de las noticias de tus clientes' },
  layout: { skipLink: 'Saltar al contenido', mainNav: 'Navegación principal', clients: 'Clientes', logout: 'Cerrar sesión' },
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
  clients: { title: 'Clientes' },
  notFound: { title: 'Página no encontrada', body: 'La dirección no existe o ha cambiado.', backHome: 'Volver al inicio' },
}
