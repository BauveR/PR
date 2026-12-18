import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { mockFetch } from '@/test/fetch'
import { renderWithProviders } from '@/test/render'
import { makeStats } from '@/test/stats'
import { ReportPage } from './ReportPage'

const t = content.es.report
const report = { client: { name: 'Acme', brandColor: '#0a6e8a', logoUrl: 'https://cdn.example/l.png' }, stats: makeStats() }
const renderPage = (route: string) =>
  renderWithProviders(<Routes><Route path="/report/:clientId" element={<ReportPage />} /></Routes>, { route })

describe('ReportPage', () => {
  it('muestra el informe con periodo, KPIs y gráficas, en tema claro y listo para imprimir', async () => {
    document.documentElement.classList.add('dark')
    const fetchMock = mockFetch({ 'GET /api/reports/c1?token=abc&from=2026-12-01&to=2026-12-03': { body: report } })
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    const { container } = renderPage('/report/c1?token=abc&from=2026-12-01&to=2026-12-03')
    expect(await screen.findByRole('heading', { level: 1, name: 'Informe de Acme' })).toBeInTheDocument()
    expect(screen.getByText(/^Del 1 dic 2026 al 3 dic 2026$/)).toBeInTheDocument()
    expect(screen.getAllByRole('term')).toHaveLength(4)
    expect(screen.getByRole('table', { name: content.es.dashboard.charts.byDay })).toBeInTheDocument()
    expect(screen.getByText(/Se ha descartado 1 visita/)).toBeInTheDocument()
    expect(document.documentElement).not.toHaveClass('dark')
    expect(fetchMock).toHaveBeenCalledWith('/api/reports/c1?token=abc&from=2026-12-01&to=2026-12-03', expect.anything())
    await userEvent.click(screen.getByRole('button', { name: t.print }))
    expect(print).toHaveBeenCalled()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('con un enlace no válido explica qué hacer sin revelar nada más', async () => {
    mockFetch({ 'GET /api/reports/c1?token=': { status: 404, body: { error: 'not_found' } } })
    const { container } = renderPage('/report/c1')
    expect(await screen.findByRole('alert')).toHaveTextContent(t.invalid.body)
    expect(screen.getByRole('heading', { level: 1, name: t.invalid.title })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
