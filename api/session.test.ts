import { cookieFrom, makeRequest, stubAuthEnv, TEST_ENV } from './_lib/request.testkit'
import { DELETE, GET, POST } from './session'

const login = (password: unknown) => POST(makeRequest('POST', '/api/session', { body: { password } }))

describe('/api/session', () => {
  beforeEach(stubAuthEnv)

  it('inicia sesión con la contraseña correcta y la sesión queda activa', async () => {
    const res = await login(TEST_ENV.ADMIN_PASSWORD)
    expect(res.status).toBe(204)
    const status = await GET(makeRequest('GET', '/api/session', { cookie: cookieFrom(res) }))
    expect(await status.json()).toEqual({ authenticated: true })
  })

  it('rechaza una contraseña incorrecta sin crear cookie', async () => {
    const res = await login('incorrecta')
    expect(res.status).toBe(401)
    expect(res.headers.get('set-cookie')).toBeNull()
    expect(await res.json()).toEqual({ error: 'invalid_credentials' })
  })

  it('rechaza entradas inválidas (zod)', async () => {
    expect((await login('')).status).toBe(400)
    expect((await login(123)).status).toBe(400)
  })

  it('sin configuración del servidor responde 500 genérico', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    vi.stubEnv('ADMIN_PASSWORD', '')
    const res = await login('lo-que-sea')
    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ error: 'internal_error' })
  })

  it('sin cookie no hay sesión, y DELETE la cierra', async () => {
    expect(await (await GET(makeRequest('GET', '/api/session'))).json()).toEqual({ authenticated: false })
    const res = await DELETE(makeRequest('DELETE', '/api/session'))
    expect(res.status).toBe(204)
    expect(res.headers.get('set-cookie')).toContain('Max-Age=0')
  })
})
