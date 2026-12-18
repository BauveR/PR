import { render, screen } from '@testing-library/react'
import { ChartTooltip } from './ChartTooltip'

const fmt = { formatLabel: (l: string) => `día ${l}`, formatValue: (v: number) => `${v} clics` }

describe('ChartTooltip', () => {
  it('muestra etiqueta y valor formateados solo cuando está activo', () => {
    const { rerender, container } = render(<ChartTooltip active label="5" payload={[{ value: 12 }]} {...fmt} />)
    expect(screen.getByText('día 5')).toBeInTheDocument()
    expect(screen.getByText('12 clics')).toBeInTheDocument()
    rerender(<ChartTooltip active={false} label="5" payload={[{ value: 12 }]} {...fmt} />)
    expect(container).toBeEmptyDOMElement()
    rerender(<ChartTooltip active label="5" payload={[]} {...fmt} />)
    expect(container).toBeEmptyDOMElement()
  })
})
