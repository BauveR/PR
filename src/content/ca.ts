import type { AppContent } from './types'

export const ca: AppContent = {
  app: { name: 'PR Monitor', tagline: "Mesura l'impacte de les notícies dels teus clients" },
  layout: { skipLink: 'Salta al contingut', mainNav: 'Navegació principal', clients: 'Clients', logout: 'Tanca la sessió' },
  auth: {
    title: "Accés d'administració",
    intro: "Introdueix la contrasenya de l'agència per gestionar clients i informes.",
    passwordLabel: 'Contrasenya',
    submit: 'Entra',
    submitting: 'Entrant…',
    checking: 'Comprovant la sessió…',
    errors: {
      invalidCredentials: 'La contrasenya no és correcta.',
      generic: "No s'ha pogut iniciar la sessió. Torna-ho a provar.",
    },
  },
  clients: { title: 'Clients' },
  notFound: { title: 'Pàgina no trobada', body: "L'adreça no existeix o ha canviat.", backHome: "Torna a l'inici" },
}
