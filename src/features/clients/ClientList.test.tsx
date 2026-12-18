import { screen, within } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { makeClient } from '@/test/factories'
import { renderWithProviders } from '@/test/render'
import { ClientList } from './ClientList'

const t = content.es

describe('ClientList', () => {
  it('lista clientes con su email, enlace de edición y marca demo', async () => {
    const real = makeClient({ name: 'Real SA', logoUrl: 'https://cdn.example/l.png' })
    const demo = makeClient({ name: 'Demo SL', demo: true })
    const { container } = renderWithProviders(<ClientList clients={[real, demo]} />)
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(within(items[0] as HTMLElement).queryByText(t.common.demoBadge)).not.toBeInTheDocument()
    expect(within(items[1] as HTMLElement).getByText(t.common.demoBadge)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Editar Real SA' })).toHaveAttribute('href', `/clients/${real.id}/edit`)
    expect(screen.getByRole('link', { name: 'Panel de Real SA' })).toHaveAttribute('href', `/clients/${real.id}`)
    expect(screen.getByRole('link', { name: 'Noticias de Real SA' })).toHaveAttribute('href', `/clients/${real.id}/news`)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('muestra los nombres como texto, nunca como HTML', () => {
    renderWithProviders(<ClientList clients={[makeClient({ name: '<img src=x onerror=alert(1)>' })]} />)
    expect(screen.getByRole('heading', { name: '<img src=x onerror=alert(1)>' })).toBeInTheDocument()
  })
})
