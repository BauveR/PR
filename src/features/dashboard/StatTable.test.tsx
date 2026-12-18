import { render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { StatTable } from './StatTable'

describe('StatTable', () => {
  it('tabla accesible con cabeceras de columna y de fila', async () => {
    const { container } = render(
      <StatTable caption="Países" headers={['País', 'Clics']} rows={[{ key: 'ES', label: 'España', value: '389' }]} />,
    )
    expect(screen.getByRole('table', { name: 'Países' })).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['País', 'Clics'])
    expect(screen.getByRole('rowheader', { name: 'España' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
