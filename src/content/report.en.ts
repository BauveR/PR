import type { ReportContent } from './report.types'

export const reportEN: ReportContent = {
  title: '{client} report',
  period: '{from} to {to}',
  print: 'Print or save as PDF',
  generated: 'Report generated on {date}.',
  invalid: {
    title: 'This link is not available',
    body: 'The report link is invalid, has expired or has been revoked. Ask the agency for a new one.',
  },
}
