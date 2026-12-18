import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { mockFetch } from '@/test/fetch'
import { renderWithProviders } from '@/test/render'
import { ReportLinkPanel } from './ReportLinkPanel'

const t = content.es.dashboard.reportLink
const range = { from: '2026-12-01', to: '2026-12-10' }
const created = { status: 201, body: { path: '/report/c1?token=abc', expiresAt: '2027-03-18T12:00:00.000Z' } }
const renderPanel = () => renderWithProviders(<ReportLinkPanel clientId="c1" range={range} />)

describe('ReportLinkPanel', () => {
  it('crea un enlace con el periodo seleccionado, listo para copiar y abrir', async () => {
    mockFetch({ 'POST /api/report-links/c1': created })
    const { container } = renderPanel()
    await userEvent.click(screen.getByRole('button', { name: t.create }))
    const expected = `${window.location.origin}/report/c1?token=abc&from=2026-12-01&to=2026-12-10`
    expect(await screen.findByLabelText(t.url)).toHaveValue(expected)
    expect(screen.getByRole('button', { name: t.copyLabel })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: t.open })).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByText('Caduca el 18 mar 2027.')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('revocar pide confirmación en el propio panel y se puede cancelar', async () => {
    const fetchMock = mockFetch({ 'DELETE /api/report-links/c1': { status: 204 } })
    renderPanel()
    await userEvent.click(screen.getByRole('button', { name: t.revoke }))
    expect(screen.getByText(t.revokeWarning)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: t.cancel }))
    expect(fetchMock).not.toHaveBeenCalledWith('/api/report-links/c1', expect.objectContaining({ method: 'DELETE' }))
    await userEvent.click(screen.getByRole('button', { name: t.revoke }))
    await userEvent.click(screen.getByRole('button', { name: t.confirmRevoke }))
    expect(await screen.findByRole('status', { name: '' })).toHaveTextContent(t.revoked)
  })

  it('avisa si la API falla', async () => {
    mockFetch({ 'POST /api/report-links/c1': { status: 500 } })
    renderPanel()
    await userEvent.click(screen.getByRole('button', { name: t.create }))
    expect(await screen.findByRole('alert')).toHaveTextContent(t.error)
  })
})
