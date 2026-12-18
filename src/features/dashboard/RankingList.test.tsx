import { render, screen, within } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { RankingList } from './RankingList'

const item = (key: string, clicks: number) => ({ key, label: key, detail: 'Medio', clicks, clicksLabel: `${clicks} clics` })

describe('RankingList', () => {
  it('es una lista ordenada con barras proporcionales al primero', async () => {
    const { container } = render(<RankingList title="Ranking" empty="Vacío" items={[item('A', 10), item('B', 5)]} />)
    const rows = within(screen.getByRole('region', { name: 'Ranking' })).getAllByRole('listitem')
    expect(screen.getByRole('list').tagName).toBe('OL')
    expect(rows).toHaveLength(2)
    const bars = container.querySelectorAll<HTMLElement>('[aria-hidden="true"] > span')
    expect([...bars].map((b) => b.style.width)).toEqual(['100%', '50%'])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('sin clics muestra el mensaje vacío', () => {
    render(<RankingList title="Ranking" empty="Vacío" items={[item('A', 0)]} />)
    expect(screen.getByText('Vacío')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })
})
