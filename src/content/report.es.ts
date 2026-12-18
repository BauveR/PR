import type { ReportContent } from './report.types'

export const reportES: ReportContent = {
  title: 'Informe de {client}',
  period: 'Del {from} al {to}',
  print: 'Imprimir o guardar en PDF',
  generated: 'Informe generado el {date}.',
  invalid: {
    title: 'Este enlace no está disponible',
    body: 'El enlace del informe no es válido, ha caducado o se ha revocado. Pide uno nuevo a la agencia.',
  },
}
