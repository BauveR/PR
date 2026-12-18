import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { makeLink } from '@/test/factories'
import { NewsLinkForm } from './NewsLinkForm'

const t = content.es.news.edit
const link = makeLink({ title: 'Original', outlet: 'Diario', publishedAt: '2026-12-01T09:15:00.000Z', utm: { source: 'diario', campaign: 'otono' } })
const save = () => userEvent.click(screen.getByRole('button', { name: t.save }))

describe('NewsLinkForm', () => {
  it('envía los cambios conservando la hora si la fecha no cambia', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    const { container } = render(<NewsLinkForm link={link} onSubmit={onSubmit} onCancel={vi.fn()} />)
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.clear(screen.getByLabelText(t.titleLabel))
    await userEvent.type(screen.getByLabelText(t.titleLabel), 'Corregido')
    await save()
    expect(onSubmit).toHaveBeenCalledWith({ title: 'Corregido', outlet: 'Diario', publishedAt: link.publishedAt, utmCampaign: 'otono' })
  })

  it('quitar los UTM envía utmCampaign null y una fecha nueva empieza a medianoche UTC', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<NewsLinkForm link={link} onSubmit={onSubmit} onCancel={vi.fn()} />)
    await userEvent.click(screen.getByRole('checkbox', { name: t.utmToggle }))
    await userEvent.clear(screen.getByLabelText(new RegExp(t.publishedAt)))
    await userEvent.type(screen.getByLabelText(new RegExp(t.publishedAt)), '2026-11-20')
    await save()
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ publishedAt: '2026-11-20T00:00:00.000Z', utmCampaign: null }))
  })

  it('valida, enfoca el error y muestra un error genérico si falla el guardado', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('red'))
    render(<NewsLinkForm link={link} onSubmit={onSubmit} onCancel={vi.fn()} />)
    await userEvent.clear(screen.getByLabelText(t.titleLabel))
    await save()
    expect(screen.getByLabelText(t.titleLabel)).toHaveFocus()
    expect(screen.getByText(t.errors.title)).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText(t.titleLabel), 'Ok')
    await save()
    expect(await screen.findByRole('alert')).toHaveTextContent(t.errors.generic)
  })
})
