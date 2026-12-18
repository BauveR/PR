import type { ReportContent } from './report.types'

export const reportCA: ReportContent = {
  title: 'Informe de {client}',
  period: 'Del {from} al {to}',
  print: 'Imprimeix o desa en PDF',
  generated: 'Informe generat el {date}.',
  invalid: {
    title: 'Aquest enllaç no està disponible',
    body: "L'enllaç de l'informe no és vàlid, ha caducat o s'ha revocat. Demana'n un de nou a l'agència.",
  },
}
