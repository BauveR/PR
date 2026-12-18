import { computeStats } from '../../../shared/stats'
import { makeClick, makeLink } from '../../../src/test/factories'
import { buildReportEmail, escapeHtml } from './reportEmail'

const link = makeLink({ id: 'link_a001', title: 'Acme <crece> & "gana"', outlet: 'Diario' })
const stats = computeStats([link], [makeClick({ linkId: link.id, at: '2026-12-02T10:00:00.000Z' })], { from: '2026-12-01', to: '2026-12-10' })
const input = {
  to: 'prensa@acme.example',
  clientName: 'Acme <script>alert(1)</script>\nBcc: x',
  brandColor: '#123456',
  stats,
  reportUrl: 'https://pr.example/report/c1?token=a&from=2026-12-01&to=2026-12-10',
  expiresAt: '2027-03-01T00:00:00.000Z',
  locale: 'es' as const,
}

describe('email del informe', () => {
  it('escapa todos los datos dinámicos del HTML', () => {
    const { html } = buildReportEmail(input)
    expect(html).not.toContain('<script>')
    expect(html).toContain('Acme &lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).toContain('Acme &lt;crece&gt; &amp; &quot;gana&quot;')
    expect(html).toContain('href="https://pr.example/report/c1?token=a&amp;from=2026-12-01&amp;to=2026-12-10"')
    expect(html).toContain('border-top:6px solid #123456')
    expect(escapeHtml(`'`)).toBe('&#39;')
  })

  it('asunto en una sola línea, versión en texto y fechas en el idioma', () => {
    const { subject, text, to } = buildReportEmail(input)
    expect(to).toBe('prensa@acme.example')
    expect(subject).not.toMatch(/[\r\n]/)
    expect(subject).toContain('del 1 de diciembre de 2026 al 10 de diciembre de 2026')
    expect(text).toContain('Clics en el periodo: 1')
    expect(text).toContain(`Ver el informe completo: ${input.reportUrl}`)
    expect(buildReportEmail({ ...input, locale: 'en' }).subject).toMatch(/report: 1 December 2026 to 10 December 2026$/)
  })

  it('sin noticia destacada ni color válido usa valores seguros', () => {
    const empty = computeStats([], [], stats.range)
    const { html, text } = buildReportEmail({ ...input, stats: empty, brandColor: 'red;background:url(x)' })
    expect(text).not.toContain('Noticia con más clics')
    expect(html).toContain('border-top:6px solid #0a6e8a')
  })
})
