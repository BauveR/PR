import { dashboardEN } from './dashboard.en'
import { reportEN } from './report.en'
import { newsEN } from './news.en'
import type { AppContent } from './types'

export const en: AppContent = {
  app: { name: 'PR Monitor', tagline: "Measure the impact of your clients' news coverage" },
  layout: { skipLink: 'Skip to content', mainNav: 'Main navigation', clients: 'Clients', logout: 'Log out', darkMode: 'Dark mode' },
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
  common: {
    demoBadge: 'Sample data',
    loading: 'Loading…',
    loadError: 'Could not load the data.',
    retry: 'Retry',
    optional: 'optional',
  },
  clients: {
    title: 'Clients',
    intro: "Manage the agency's clients and their news coverage.",
    newClient: 'New client',
    empty: 'No clients yet. Create the first one to start tracking news.',
    edit: 'Edit',
    editLabel: 'Edit {name}',
    news: 'News',
    newsLabel: 'News for {name}',
    dashboard: 'Dashboard',
    dashboardLabel: '{name} dashboard',
    form: {
      newTitle: 'New client',
      editTitle: 'Edit client',
      name: 'Name',
      reportEmail: 'Report email',
      reportEmailHint: 'The report link is sent to this address.',
      brandColor: 'Brand colour',
      logoUrl: 'Logo URL',
      logoUrlHint: 'An https image address.',
      save: 'Save',
      saving: 'Saving…',
      cancel: 'Cancel',
      errors: {
        name: 'Enter a name of up to 120 characters.',
        reportEmail: 'Enter a valid email.',
        brandColor: 'Pick a colour in #RRGGBB format.',
        logoUrl: 'Enter a valid http or https URL.',
        generic: 'Could not save. Please try again.',
      },
    },
  },
  news: newsEN,
  dashboard: dashboardEN,
  report: reportEN,
  notFound: { title: 'Page not found', body: 'The address does not exist or has changed.', backHome: 'Back to home' },
}
