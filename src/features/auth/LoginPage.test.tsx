import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { axe } from 'vitest-axe'
import { content } from '@/content'
import { anonymousSession, mockFetch } from '@/test/fetch'
import { renderWithProviders } from '@/test/render'
import { LoginPage } from './LoginPage'

const t = content.es.auth

function renderLogin() {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<p>zona privada</p>} />
    </Routes>,
    { route: '/login' },
  )
}

async function submit(password: string) {
  await userEvent.type(screen.getByLabelText(t.passwordLabel), password)
  await userEvent.click(screen.getByRole('button', { name: t.submit }))
}

describe('LoginPage', () => {
  it('muestra un formulario etiquetado y accesible', async () => {
    mockFetch(anonymousSession)
    const { container } = renderLogin()
    expect(screen.getByLabelText(t.passwordLabel)).toHaveAttribute('autocomplete', 'current-password')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('con contraseña incorrecta anuncia el error y lo asocia al campo', async () => {
    mockFetch({ ...anonymousSession, 'POST /api/session': { status: 401, body: { error: 'invalid_credentials' } } })
    renderLogin()
    await submit('mala')
    expect(await screen.findByRole('alert')).toHaveTextContent(t.errors.invalidCredentials)
    expect(screen.getByLabelText(t.passwordLabel)).toHaveAttribute('aria-invalid', 'true')
  })

  it('ante un fallo del servidor muestra un error genérico', async () => {
    mockFetch({ ...anonymousSession, 'POST /api/session': { status: 500, body: { error: 'internal_error' } } })
    renderLogin()
    await submit('loquesea')
    expect(await screen.findByRole('alert')).toHaveTextContent(t.errors.generic)
  })

  it('con la contraseña correcta entra en la zona privada', async () => {
    const fetchMock = mockFetch({ ...anonymousSession, 'POST /api/session': { status: 204 } })
    renderLogin()
    await submit('buena')
    expect(await screen.findByText('zona privada')).toBeInTheDocument()
    const body = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')?.[1]?.body
    expect(JSON.parse(String(body))).toEqual({ password: 'buena' })
  })
})
