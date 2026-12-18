import { dashboardCA } from './dashboard.ca'
import { reportCA } from './report.ca'
import { newsCA } from './news.ca'
import type { AppContent } from './types'

export const ca: AppContent = {
  app: { name: 'PR Monitor', tagline: "Mesura l'impacte de les notícies dels teus clients" },
  layout: { skipLink: 'Salta al contingut', mainNav: 'Navegació principal', clients: 'Clients', logout: 'Tanca la sessió', darkMode: 'Mode fosc' },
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
  common: {
    demoBadge: "Dades d'exemple",
    loading: 'Carregant…',
    loadError: "No s'han pogut carregar les dades.",
    retry: 'Torna-ho a provar',
    optional: 'opcional',
  },
  clients: {
    title: 'Clients',
    intro: "Gestiona els clients de l'agència i les seves notícies.",
    newClient: 'Client nou',
    empty: 'Encara no hi ha clients. Crea el primer per començar a registrar notícies.',
    edit: 'Edita',
    editLabel: 'Edita {name}',
    news: 'Notícies',
    newsLabel: 'Notícies de {name}',
    dashboard: 'Tauler',
    dashboardLabel: 'Tauler de {name}',
    form: {
      newTitle: 'Client nou',
      editTitle: 'Edita el client',
      name: 'Nom',
      reportEmail: "Correu per a l'informe",
      reportEmailHint: "A aquesta adreça s'envia l'enllaç de l'informe.",
      brandColor: 'Color de marca',
      logoUrl: 'URL del logotip',
      logoUrlHint: "Adreça https d'una imatge.",
      save: 'Desa',
      saving: 'Desant…',
      cancel: 'Cancel·la',
      errors: {
        name: 'Escriu un nom de fins a 120 caràcters.',
        reportEmail: 'Escriu un correu vàlid.',
        brandColor: 'Tria un color en format #RRGGBB.',
        logoUrl: 'Escriu una URL http o https vàlida.',
        generic: "No s'ha pogut desar. Torna-ho a provar.",
      },
    },
  },
  news: newsCA,
  dashboard: dashboardCA,
  report: reportCA,
  notFound: { title: 'Pàgina no trobada', body: "L'adreça no existeix o ha canviat.", backHome: "Torna a l'inici" },
}
