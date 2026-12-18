import { screen, within } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { renderWithProviders } from '@/test/render'
import { makeStats } from '@/test/stats'
import { BreakdownChart } from './BreakdownChart'
import { ClicksByDayChart } from './ClicksByDayChart'
import { DashboardPanels } from './DashboardPanels'

const t = content.es.dashboard

describe('gráficas del dashboard', () => {
  it('ClicksByDayChart dibuja la serie y ofrece la tabla por días', async () => {
    const { container } = renderWithProviders(<ClicksByDayChart data={makeStats().clicksByDay} />)
    expect(container.querySelector('.recharts-area')).not.toBeNull()
    const table = screen.getByRole('table', { name: t.charts.byDay })
    expect(within(table).getAllByRole('row')).toHaveLength(4)
    expect(within(table).getByRole('rowheader', { name: '1 dic' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('BreakdownChart dibuja una barra por categoría y su tabla', () => {
    const rows = [{ key: 'm', label: 'Móvil', clicks: 3 }, { key: 'd', label: 'Escritorio', clicks: 1 }]
    const { container } = renderWithProviders(<BreakdownChart title="Dispositivos" header="Dispositivo" rows={rows} />)
    expect(container.querySelectorAll('.recharts-bar-rectangle')).toHaveLength(2)
    expect(within(screen.getByRole('table')).getByRole('rowheader', { name: 'Escritorio' })).toBeInTheDocument()
  })

  it('DashboardPanels reúne gráficas y rankings con plurales correctos', () => {
    renderWithProviders(<DashboardPanels stats={makeStats()} />)
    expect(screen.getAllByRole('table')).toHaveLength(3)
    const outlets = within(screen.getByRole('region', { name: t.rankings.outlets }))
    expect(outlets.getAllByText('1 noticia')).toHaveLength(2)
    expect(outlets.getByText('1 clic')).toBeInTheDocument()
  })
})
