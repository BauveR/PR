import { lastDays } from '@shared/dates'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { renderWithProviders } from '@/test/render'
import { DateRangeFilter } from './DateRangeFilter'

const t = content.es.dashboard.filter

describe('DateRangeFilter', () => {
  it('marca el atajo activo y aplica otro al pulsarlo', async () => {
    const onChange = vi.fn()
    const { container } = renderWithProviders(<DateRangeFilter range={lastDays(30)} onChange={onChange} />)
    expect(screen.getByRole('button', { name: t.last30 })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: t.last7 }))
    expect(onChange).toHaveBeenCalledWith(lastDays(7))
    expect(screen.getByLabelText(t.from)).toHaveValue(lastDays(7).from)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('aplica fechas a medida y rechaza un rango invertido', async () => {
    const onChange = vi.fn()
    renderWithProviders(<DateRangeFilter range={{ from: '2026-11-01', to: '2026-11-30' }} onChange={onChange} />)
    expect(screen.getByRole('button', { name: t.last30 })).toHaveAttribute('aria-pressed', 'false')
    const from = screen.getByLabelText(t.from)
    await userEvent.clear(from)
    await userEvent.type(from, '2026-12-15')
    await userEvent.click(screen.getByRole('button', { name: t.apply }))
    expect(screen.getByRole('alert')).toHaveTextContent(t.invalid)
    expect(from).toHaveAttribute('aria-invalid', 'true')
    expect(onChange).not.toHaveBeenCalled()
    await userEvent.clear(from)
    await userEvent.type(from, '2026-11-10')
    await userEvent.click(screen.getByRole('button', { name: t.apply }))
    expect(onChange).toHaveBeenCalledWith({ from: '2026-11-10', to: '2026-11-30' })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
