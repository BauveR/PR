import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { ChartCard } from './ChartCard'

const table = (
  <table>
    <caption>Clics por día</caption>
    <tbody><tr><th scope="row">1 dic</th><td>12</td></tr></tbody>
  </table>
)

describe('ChartCard', () => {
  it('oculta la gráfica a lectores de pantalla y ofrece siempre la tabla alternativa', async () => {
    const { container } = render(
      <ChartCard title="Clics por día" chart={<svg data-testid="chart" />} table={table} showTableLabel="Ver tabla" hideTableLabel="Ver gráfica" />,
    )
    expect(screen.getByRole('region', { name: 'Clics por día' })).toBeInTheDocument()
    expect(screen.getByTestId('chart').parentElement).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('table', { name: 'Clics por día' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('el botón muestra u oculta la tabla visible e indica su estado', async () => {
    render(<ChartCard title="Clics" description="Últimos 30 días" chart={<svg />} table={table} showTableLabel="Ver tabla" hideTableLabel="Ver gráfica" />)
    const button = screen.getByRole('button', { name: 'Ver tabla' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(button)
    expect(screen.getByRole('button', { name: 'Ver gráfica' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('table').parentElement).not.toHaveClass('sr-only')
  })
})
