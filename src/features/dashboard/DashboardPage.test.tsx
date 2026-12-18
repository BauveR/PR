import { lastDays } from '@shared/dates'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { makeClient } from '@/test/factories'
import { mockFetch } from '@/test/fetch'
import { renderWithProviders } from '@/test/render'
import { makeStats } from '@/test/stats'
import { DashboardPage } from './DashboardPage'

const t = content.es.dashboard
const client = makeClient({ id: 'c1', name: 'Acme' })
const statsUrl = 'GET /api/stats/c1?from=2026-12-01&to=2026-12-03'
const renderPage = (route = '/clients/c1?from=2026-12-01&to=2026-12-03') =>
  renderWithProviders(<Routes><Route path="/clients/:clientId" element={<DashboardPage />} /></Routes>, { route })

describe('DashboardPage', () => {
  it('muestra KPIs, gráficas con tabla alternativa, rankings y bots descartados', async () => {
    mockFetch({ 'GET /api/clients/c1': { body: client }, [statsUrl]: { body: makeStats() } })
    const { container } = renderPage()
    expect(await screen.findByRole('heading', { level: 1, name: 'Panel de Acme' })).toBeInTheDocument()
    expect(await screen.findByText('Acme crece un 30 %', { selector: 'dd span' })).toBeInTheDocument()
    expect(screen.getByText('3 clics en Diario Uno')).toBeInTheDocument()
    expect(screen.getByRole('table', { name: t.charts.byDay })).toBeInTheDocument()
    expect(within(screen.getByRole('table', { name: t.charts.countries })).getByText('España')).toBeInTheDocument()
    expect(within(screen.getByRole('table', { name: t.charts.countries })).getByText(t.unknownCountry)).toBeInTheDocument()
    const news = within(screen.getByRole('region', { name: t.rankings.news }))
    expect(news.getByRole('link', { name: 'Acme crece un 30 %' })).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByText(/Se ha descartado 1 visita de/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: t.manageNews })).toHaveAttribute('href', '/clients/c1/news')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('sin clics lo indica en los rankings y no destaca ninguna noticia', async () => {
    const empty = { ...makeStats(), topLink: null, botClicks: 0, links: [], outlets: [] }
    mockFetch({ 'GET /api/clients/c1': { body: client }, [statsUrl]: { body: empty } })
    renderPage()
    expect(await screen.findByText(content.es.dashboard.kpis.none)).toBeInTheDocument()
    expect(screen.getAllByText(t.rankings.empty)).toHaveLength(2)
    expect(screen.queryByText(/descartado/)).not.toBeInTheDocument()
  })

  it('al elegir otro periodo vuelve a pedir las estadísticas de ese rango', async () => {
    const week = lastDays(7)
    const fetchMock = mockFetch({ 'GET /api/clients/c1': { body: client }, [statsUrl]: { body: makeStats() } })
    renderPage()
    await userEvent.click(await screen.findByRole('button', { name: t.filter.last7 }))
    expect(fetchMock.mock.calls.map(([url]) => String(url))).toContain(`/api/stats/c1?from=${week.from}&to=${week.to}`)
    expect(screen.getByRole('button', { name: t.filter.last7 })).toHaveAttribute('aria-pressed', 'true')
  })

  it('sin fechas en la URL pide los últimos 30 días', async () => {
    const fetchMock = mockFetch({ 'GET /api/clients/c1': { body: client } })
    renderPage('/clients/c1')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(fetchMock.mock.calls.map(([url]) => String(url))).toContainEqual(expect.stringMatching(/^\/api\/stats\/c1\?from=\d{4}-\d\d-\d\d&to=/))
  })
})
