import type { AppContent } from './types'

export const en: AppContent = {
  app: { name: 'PR Monitor', tagline: "Measure the impact of your clients' news coverage" },
  layout: { skipLink: 'Skip to content', mainNav: 'Main navigation', clients: 'Clients', logout: 'Log out' },
  auth: {
    title: 'Admin access',
    intro: "Enter the agency password to manage clients and reports.",
    passwordLabel: 'Password',
    submit: 'Log in',
    submitting: 'Logging in…',
    checking: 'Checking session…',
    errors: {
      invalidCredentials: 'The password is not correct.',
      generic: 'Could not log in. Please try again.',
    },
  },
  clients: { title: 'Clients' },
  notFound: { title: 'Page not found', body: 'The address does not exist or has changed.', backHome: 'Back to home' },
}
