import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { mockFetch } from '@/test/fetch'
import { renderWithProviders } from '@/test/render'
import { SendReportPanel } from './SendReportPanel'

const t = content.es.dashboard.sendReport
const range = { from: '2026-12-01', to: '2026-12-10' }
const delivery = (status: string, to = 'prensa@acme.example') => ({ status: 201, body: { id: 'd1', clientId: 'c1', to, at: '2026-12-18T10:00:00.000Z', status } })
const renderPanel = (onSent = vi.fn()) =>
  renderWithProviders(<SendReportPanel clientId="c1" defaultTo="prensa@acme.example" range={range} onSent={onSent} />)

describe('SendReportPanel', () => {
  it('envía el informe del periodo al contacto del cliente', async () => {
    const fetchMock = mockFetch({ 'POST /api/report-sends': delivery('sent') })
    const onSent = vi.fn()
    const { container } = renderPanel(onSent)
    expect(screen.getByLabelText(new RegExp(t.to))).toHaveValue('prensa@acme.example')
    await userEvent.click(screen.getByRole('button', { name: t.submit }))
    expect(await screen.findByRole('status')).toHaveTextContent('Informe enviado a prensa@acme.example.')
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')
    expect(JSON.parse(String(post?.[1]?.body))).toEqual({ clientId: 'c1', to: 'prensa@acme.example', range, locale: 'es' })
    expect(onSent).toHaveBeenCalled()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('avisa cuando el envío es simulado y permite cambiar el destinatario', async () => {
    mockFetch({ 'POST /api/report-sends': delivery('simulated', 'otra@acme.example') })
    renderPanel()
    const field = screen.getByLabelText(new RegExp(t.to))
    await userEvent.clear(field)
    await userEvent.type(field, 'otra@acme.example')
    await userEvent.click(screen.getByRole('button', { name: t.submit }))
    expect(await screen.findByRole('status')).toHaveTextContent(/Envío simulado a otra@acme.example/)
  })

  it('muestra un error si falla', async () => {
    mockFetch({ 'POST /api/report-sends': { status: 502, body: { error: 'send_failed' } } })
    renderPanel()
    await userEvent.click(screen.getByRole('button', { name: t.submit }))
    expect(await screen.findByRole('alert')).toHaveTextContent(t.error)
  })
})
