import type { DashboardContent } from './dashboard.types'
import type { ReportContent } from './report.types'
export type Locale = 'es' | 'ca' | 'en'

export interface AppContent {
  app: { name: string; tagline: string }
  layout: { skipLink: string; mainNav: string; clients: string; logout: string; darkMode: string }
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
    news: string
    newsLabel: string
    dashboard: string
    dashboardLabel: string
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
  news: NewsContent
  dashboard: DashboardContent
  report: ReportContent
  notFound: { title: string; body: string; backHome: string }
}

export interface NewsContent {
  title: string
  back: string
  add: {
    title: string
    urls: string
    urlsHint: string
    utmToggle: string
    utmCampaign: string
    utmHint: string
    submit: string
    submitting: string
    result: string
    resultFailed: string
    errors: { empty: string; invalidLines: string; tooMany: string; utmCampaign: string; generic: string }
  }
  list: {
    caption: string
    empty: string
    columns: { title: string; outlet: string; date: string; tracking: string; actions: string }
    newTab: string
    noDate: string
    copy: string
    copyLabel: string
    copied: string
    edit: string
    editLabel: string
    utm: string
  }
  edit: {
    title: string
    titleLabel: string
    outlet: string
    publishedAt: string
    imageUrl: string
    utmToggle: string
    utmCampaign: string
    save: string
    saving: string
    cancel: string
    errors: { title: string; outlet: string; publishedAt: string; imageUrl: string; utmCampaign: string; generic: string }
  }
}

export type { DashboardContent }
