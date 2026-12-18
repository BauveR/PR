import { screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { renderWithProviders } from '@/test/render'
import { makeStats } from '@/test/stats'
import { KpiGrid } from './KpiGrid'

describe('KpiGrid', () => {
  it('muestra los cuatro indicadores con cifras formateadas', async () => {
    const stats = { ...makeStats(), totals: { news: 2, clicks: 12345, clicksLast7Days: 4 } }
    const { container } = renderWithProviders(<KpiGrid stats={stats} />)
    expect(screen.getAllByRole('term')).toHaveLength(4)
    expect(screen.getByText('12.345')).toBeInTheDocument()
    expect(screen.getByText('3 clics en Diario Uno')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('usa el singular con un solo clic', () => {
    const top = { id: 'l1', title: 'Noticia', outlet: 'Diario Uno', url: 'https://diario.example/n', slug: 'abc12345', clicks: 1 }
    renderWithProviders(<KpiGrid stats={{ ...makeStats(), topLink: top }} />)
    expect(screen.getByText('1 clic en Diario Uno')).toBeInTheDocument()
  })
})
