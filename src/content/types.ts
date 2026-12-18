export type Locale = 'es' | 'ca' | 'en'

export interface AppContent {
  app: { name: string; tagline: string }
  layout: { skipLink: string; mainNav: string; clients: string; logout: string }
  auth: {
    title: string
    intro: string
    passwordLabel: string
    submit: string
    submitting: string
    checking: string
    errors: { invalidCredentials: string; generic: string }
  }
  common: { demoBadge: string; loading: string; loadError: string; retry: string; optional: string }
  clients: {
    title: string
    intro: string
    newClient: string
    empty: string
    edit: string
    editLabel: string
    form: {
      newTitle: string
      editTitle: string
      name: string
      reportEmail: string
      reportEmailHint: string
      brandColor: string
      logoUrl: string
      logoUrlHint: string
      save: string
      saving: string
      cancel: string
      errors: { name: string; reportEmail: string; brandColor: string; logoUrl: string; generic: string }
    }
  }
  notFound: { title: string; body: string; backHome: string }
}
