import { render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { DemoBadge } from './DemoBadge'

describe('DemoBadge', () => {
  it('indica claramente que son datos de ejemplo', async () => {
    const { container } = render(<DemoBadge />)
    expect(screen.getByText(content.es.common.demoBadge)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
