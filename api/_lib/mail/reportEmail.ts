import { emailContent } from '../../../shared/content/email'
import type { ClientStats } from '../../../shared/stats'
import type { MailMessage } from './ReportMailer'

type Locale = keyof typeof emailContent
const TAGS: Record<Locale, string> = { es: 'es-ES', ca: 'ca-ES', en: 'en-GB' }

/** Escapa todo dato dinámico antes de meterlo en el HTML del email. */
export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c)

const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match)

interface Input {
  to: string
  clientName: string
  brandColor: string
  stats: ClientStats
  reportUrl: string
  expiresAt: string
  locale: Locale
}

/** Email del informe: resumen de KPIs y botón al informe público (HTML con estilos en línea + texto plano). */
export function buildReportEmail({ to, clientName, brandColor, stats, reportUrl, expiresAt, locale }: Input): MailMessage {
  const t = emailContent[locale]
  const date = (iso: string) => new Intl.DateTimeFormat(TAGS[locale], { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso))
  const num = (n: number) => new Intl.NumberFormat(TAGS[locale]).format(n)
  const raw = { client: clientName, from: date(`${stats.range.from}T00:00:00Z`), to: date(`${stats.range.to}T00:00:00Z`), date: date(expiresAt) }
  const safe = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, escapeHtml(v)]))
  const rows: [string, string][] = [[t.clicks, num(stats.totals.clicks)], [t.news, num(stats.totals.news)]]
  if (stats.topLink) rows.push([t.top, `${stats.topLink.title} (${stats.topLink.outlet})`])
  const color = /^#[0-9a-f]{6}$/i.test(brandColor) ? brandColor : '#0a6e8a'

  const html = `<!doctype html><html lang="${locale}"><body style="margin:0;background:#eef2f7;font-family:Arial,sans-serif;color:#13233a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;padding:32px">
<tr><td style="border-top:6px solid ${color};padding-top:16px;font-size:16px;line-height:1.5">${fill(escapeHtml(t.intro), safe)}</td></tr>
${rows.map(([label, value]) => `<tr><td style="padding-top:16px"><div style="font-size:13px;color:#44546b">${escapeHtml(label)}</div><div style="font-size:22px;font-weight:bold">${escapeHtml(value)}</div></td></tr>`).join('\n')}
<tr><td style="padding-top:28px"><a href="${escapeHtml(reportUrl)}" style="display:inline-block;background:#0a6e8a;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">${escapeHtml(t.cta)}</a></td></tr>
<tr><td style="padding-top:16px;font-size:13px;color:#44546b">${fill(escapeHtml(t.expires), safe)}</td></tr>
<tr><td style="padding-top:24px;font-size:12px;color:#44546b">${escapeHtml(t.footer)}</td></tr>
</table></td></tr></table></body></html>`

  const text = [fill(t.intro, raw), '', ...rows.map(([label, value]) => `${label}: ${value}`), '', `${t.cta}: ${reportUrl}`, fill(t.expires, raw), '', t.footer].join('\n')
  return { to, subject: fill(t.subject, raw).replace(/[\r\n]+/g, ' '), html, text }
}
