import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { ResourceStatus } from './ResourceStatus'

const t = content.es.common
const show = (data: string) => <p>{data}</p>

describe('ResourceStatus', () => {
  it('anuncia la carga con role=status', () => {
    render(<ResourceStatus state={{ status: 'loading' }} onRetry={vi.fn()}>{show}</ResourceStatus>)
    expect(screen.getByRole('status')).toHaveTextContent(t.loading)
  })

  it('anuncia el error y permite reintentar', async () => {
    const onRetry = vi.fn()
    const { container } = render(<ResourceStatus state={{ status: 'error', error: new Error() }} onRetry={onRetry}>{show}</ResourceStatus>)
    expect(screen.getByRole('alert')).toHaveTextContent(t.loadError)
    await userEvent.click(screen.getByRole('button', { name: t.retry }))
    expect(onRetry).toHaveBeenCalled()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('con datos renderiza el contenido', () => {
    render(<ResourceStatus state={{ status: 'ready', data: 'listo' }} onRetry={vi.fn()}>{show}</ResourceStatus>)
    expect(screen.getByText('listo')).toBeInTheDocument()
  })
})
