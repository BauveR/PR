/** Formas plurales según `Intl.PluralRules` (`one` y `other` bastan en ES, CA y EN). */
export interface Plural {
  one: string
  other: string
}

import type { ReportLinkContent, SendReportContent } from './report.types'

export interface DashboardContent {
  title: string
  manageNews: string
  back: string
  filter: { legend: string; last7: string; last30: string; last90: string; from: string; to: string; apply: string; invalid: string }
  kpis: { news: string; clicks: string; last7: string; top: string; topDetail: Plural; none: string }
  charts: {
    byDay: string
    devices: string
    countries: string
    showTable: string
    hideTable: string
    date: string
    clicks: string
    device: string
    country: string
  }
  rankings: { news: string; outlets: string; newsCount: Plural; clicks: Plural; empty: string }
  devices: { mobile: string; desktop: string; tablet: string }
  unknownCountry: string
  bots: Plural
  reportLink: ReportLinkContent
  sendReport: SendReportContent
}
