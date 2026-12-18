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
  clients: { title: string }
  notFound: { title: string; body: string; backHome: string }
}
