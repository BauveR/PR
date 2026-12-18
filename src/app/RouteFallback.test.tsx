import { render, screen } from '@testing-library/react'
import { content } from '@/content'
import { RouteFallback } from './RouteFallback'

describe('RouteFallback', () => {
  it('anuncia la carga a lectores de pantalla', () => {
    render(<RouteFallback />)
    expect(screen.getByRole('status')).toHaveTextContent(content.es.common.loading)
  })
})
