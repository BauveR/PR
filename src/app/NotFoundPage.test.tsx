import { screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { renderWithProviders } from '@/test/render'
import { NotFoundPage } from './NotFoundPage'

describe('NotFoundPage', () => {
  it('explica el error y ofrece volver al inicio', async () => {
    const { container } = renderWithProviders(<NotFoundPage />)
    expect(screen.getByRole('heading', { level: 1, name: content.es.notFound.title })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: content.es.notFound.backHome })).toHaveAttribute('href', '/')
    expect(await axe(container)).toHaveNoViolations()
  })
})
