import { screen, within } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { makeLink } from '@/test/factories'
import { renderWithProviders } from '@/test/render'
import { NewsTable } from './NewsTable'

const t = content.es.news.list

describe('NewsTable', () => {
  it('muestra noticias con enlace externo seguro, fecha, UTM, seguimiento y edición', async () => {
    const link = makeLink({ clientId: 'c1aaaa', title: 'Acme crece', publishedAt: '2026-12-01T10:00:00.000Z', utm: { source: 'd', campaign: 'otono' } })
    const { container } = renderWithProviders(<NewsTable links={[link, makeLink({ title: 'Demo', demo: true })]} />)
    const external = screen.getByRole('link', { name: `Acme crece ${t.newTab}` })
    expect(external).toHaveAttribute('rel', 'noopener noreferrer')
    expect(external).toHaveAttribute('target', '_blank')
    expect(screen.getByText('UTM: otono')).toBeInTheDocument()
    expect(screen.getByText(`/r/${link.slug}`)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Editar Acme crece' })).toHaveAttribute('href', `/clients/c1aaaa/news/${link.id}/edit`)
    expect(within(screen.getAllByRole('row')[2] as HTMLElement).getByText(content.es.common.demoBadge)).toBeInTheDocument()
    expect(screen.getByText(t.noDate)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('muestra los títulos extraídos como texto, nunca como HTML', () => {
    renderWithProviders(<NewsTable links={[makeLink({ title: '<img src=x onerror=alert(1)>' })]} />)
    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeInTheDocument()
    expect(document.querySelector('img[src="x"]')).toBeNull()
  })

  it('sin noticias muestra un mensaje', () => {
    renderWithProviders(<NewsTable links={[]} />)
    expect(screen.getByText(t.empty)).toBeInTheDocument()
  })
})
