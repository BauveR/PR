import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { mockFetch } from '@/test/fetch'
import { renderWithProviders } from '@/test/render'
import { NewsBatchForm } from './NewsBatchForm'

const t = content.es.news.add
const urlsField = () => screen.getByRole('textbox', { name: t.urls })
const submit = () => userEvent.click(screen.getByRole('button', { name: t.submit }))

describe('NewsBatchForm', () => {
  it('envía varios enlaces con UTM y anuncia el resultado', async () => {
    const created = [{ metadata: 'ok' }, { metadata: 'failed' }]
    const fetchMock = mockFetch({ 'POST /api/links': { status: 201, body: { created } } })
    const onCreated = vi.fn()
    const { container } = renderWithProviders(<NewsBatchForm clientId="c1aaaa" onCreated={onCreated} />)
    await userEvent.type(urlsField(), 'https://a.example/1{enter}https://b.example/2')
    await userEvent.click(screen.getByRole('checkbox', { name: t.utmToggle }))
    await userEvent.type(screen.getByRole('textbox', { name: t.utmCampaign }), 'verano')
    await submit()
    expect(await screen.findByText(/Se han añadido 2 noticias\. 1 sin datos automáticos/)).toBeInTheDocument()
    const body = JSON.parse(String(fetchMock.mock.calls.at(-1)?.[1]?.body)) as unknown
    expect(body).toEqual({ clientId: 'c1aaaa', urls: ['https://a.example/1', 'https://b.example/2'], utmCampaign: 'verano' })
    expect(onCreated).toHaveBeenCalled()
    expect(urlsField()).toHaveValue('')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('valida en el navegador: vacío, líneas inválidas y campaña obligatoria', async () => {
    const fetchMock = mockFetch({})
    renderWithProviders(<NewsBatchForm clientId="c1aaaa" onCreated={vi.fn()} />)
    await submit()
    expect(urlsField()).toHaveAccessibleDescription(expect.stringContaining(t.errors.empty))
    await userEvent.type(urlsField(), 'https://a.example{enter}esto no{enter}ftp://x')
    await userEvent.click(screen.getByRole('checkbox', { name: t.utmToggle }))
    await submit()
    expect(screen.getByText('Estas líneas no son enlaces válidos (http o https en un dominio público): 2, 3.')).toBeInTheDocument()
    expect(screen.getByText(t.errors.utmCampaign)).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalledWith('/api/links', expect.anything())
  })

  it('limita el número de enlaces y muestra un error si la API falla', async () => {
    mockFetch({ 'POST /api/links': { status: 500 } })
    renderWithProviders(<NewsBatchForm clientId="c1aaaa" onCreated={vi.fn()} />)
    const many = Array.from({ length: 51 }, (_, i) => `https://m.example/${i}`).join('\n')
    await userEvent.click(urlsField())
    await userEvent.paste(many)
    await submit()
    expect(screen.getByText('Como máximo 50 enlaces cada vez.')).toBeInTheDocument()
    await userEvent.clear(urlsField())
    await userEvent.type(urlsField(), 'https://a.example/1')
    await submit()
    expect(await screen.findByRole('alert')).toHaveTextContent(t.errors.generic)
  })
})
