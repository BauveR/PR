import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { ApiError } from '@/lib/api'
import { ClientForm } from './ClientForm'

const t = content.es.clients.form

async function fill(name: string, email: string) {
  if (name) await userEvent.type(screen.getByLabelText(t.name), name)
  if (email) await userEvent.type(screen.getByLabelText(t.reportEmail), email)
  await userEvent.click(screen.getByRole('button', { name: t.save }))
}

describe('ClientForm', () => {
  it('envía los datos validados', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    const { container } = render(<ClientForm onSubmit={onSubmit} onCancel={vi.fn()} />)
    expect(await axe(container)).toHaveNoViolations()
    await fill('  Acme  ', 'prensa@acme.example')
    expect(onSubmit).toHaveBeenCalledWith({ name: 'Acme', reportEmail: 'prensa@acme.example', brandColor: '#3355ff' })
  })

  it('valida en el navegador y enfoca el primer campo con error', async () => {
    const onSubmit = vi.fn()
    render(<ClientForm onSubmit={onSubmit} onCancel={vi.fn()} />)
    await userEvent.type(screen.getByLabelText(new RegExp(t.logoUrl)), 'ftp://x')
    await fill('', 'no-es-email')
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByLabelText(t.name)).toHaveFocus()
    expect(screen.getByLabelText(t.name)).toHaveAccessibleDescription(t.errors.name)
    expect(screen.getByText(t.errors.reportEmail)).toBeInTheDocument()
    expect(screen.getByText(t.errors.logoUrl)).toBeInTheDocument()
  })

  it('muestra los errores de campo que devuelve la API o uno genérico', async () => {
    const onSubmit = vi.fn().mockRejectedValueOnce(new ApiError(400, 'invalid_input', { reportEmail: 'invalid_format' }))
    onSubmit.mockRejectedValueOnce(new Error('red'))
    render(<ClientForm initial={{ name: 'Acme', reportEmail: 'a@b.example', brandColor: '#000000' }} onSubmit={onSubmit} onCancel={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: t.save }))
    expect(await screen.findByText(t.errors.reportEmail)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: t.save }))
    expect(await screen.findByRole('alert')).toHaveTextContent(t.errors.generic)
  })

  it('cancelar avisa al padre', async () => {
    const onCancel = vi.fn()
    render(<ClientForm onSubmit={vi.fn()} onCancel={onCancel} />)
    await userEvent.click(screen.getByRole('button', { name: t.cancel }))
    expect(onCancel).toHaveBeenCalled()
  })
})
