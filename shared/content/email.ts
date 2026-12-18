/** Textos del email del informe (servidor). `{clave}` se sustituye por el valor escapado. */
export interface EmailContent {
  subject: string
  intro: string
  clicks: string
  news: string
  top: string
  cta: string
  expires: string
  footer: string
}

export const emailContent: Record<'es' | 'ca' | 'en', EmailContent> = {
  es: {
    subject: 'Informe de {client}: del {from} al {to}',
    intro: 'Aquí tienes el informe de {client} del {from} al {to}.',
    clicks: 'Clics en el periodo',
    news: 'Noticias publicadas',
    top: 'Noticia con más clics',
    cta: 'Ver el informe completo',
    expires: 'El enlace caduca el {date}.',
    footer: 'Has recibido este email porque la agencia te envía el seguimiento de tus apariciones en prensa.',
  },
  ca: {
    subject: 'Informe de {client}: del {from} al {to}',
    intro: "Aquí tens l'informe de {client} del {from} al {to}.",
    clicks: 'Clics en el període',
    news: 'Notícies publicades',
    top: 'Notícia amb més clics',
    cta: "Mostra l'informe complet",
    expires: "L'enllaç caduca el {date}.",
    footer: "Has rebut aquest correu perquè l'agència t'envia el seguiment de les teves aparicions a la premsa.",
  },
  en: {
    subject: '{client} report: {from} to {to}',
    intro: 'Here is the {client} report from {from} to {to}.',
    clicks: 'Clicks in the period',
    news: 'Published news',
    top: 'Most clicked news',
    cta: 'View the full report',
    expires: 'The link expires on {date}.',
    footer: 'You are receiving this email because the agency sends you the follow-up of your press coverage.',
  },
}
