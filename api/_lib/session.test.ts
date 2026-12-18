import { makeRequest, TEST_ENV } from './request.testkit'
import { checkPassword, clearSessionCookie, createSessionCookie, isAuthenticated, SESSION_TTL_SECONDS } from './session'

const req = makeRequest('POST', '/api/session')
const withCookie = (setCookie: string) => makeRequest('GET', '/', { cookie: setCookie.split(';')[0] ?? '' })

describe('session', () => {
  it('comprueba la contraseña', () => {
    expect(checkPassword(TEST_ENV.ADMIN_PASSWORD, TEST_ENV)).toBe(true)
    expect(checkPassword('otra', TEST_ENV)).toBe(false)
  })

  it('crea una cookie HttpOnly, SameSite=Strict y Secure en https', () => {
    const cookie = createSessionCookie(req, TEST_ENV)
    expect(cookie).toMatch(/^pr_session=\d+\.[\w-]+; Path=\/; HttpOnly; SameSite=Strict; Max-Age=28800; Secure$/)
    const local = createSessionCookie(new Request('http://localhost:5173/api/session'), TEST_ENV)
    expect(local).not.toContain('Secure')
  })

  it('acepta su propia cookie y rechaza cookies manipuladas o ausentes', () => {
    const cookie = createSessionCookie(req, TEST_ENV)
    expect(isAuthenticated(withCookie(cookie), TEST_ENV)).toBe(true)
    expect(isAuthenticated(withCookie(cookie.replace(/\.[\w-]+/, '.firmafalsa')), TEST_ENV)).toBe(false)
    expect(isAuthenticated(withCookie(cookie.replace(/=\d+/, '=9999999999')), TEST_ENV)).toBe(false)
    expect(isAuthenticated(makeRequest('GET', '/'), TEST_ENV)).toBe(false)
    expect(isAuthenticated(makeRequest('GET', '/', { cookie: 'pr_session=basura' }), TEST_ENV)).toBe(false)
  })

  it('caduca a las 8 horas', () => {
    const now = Date.now()
    const cookie = createSessionCookie(req, TEST_ENV, now)
    expect(isAuthenticated(withCookie(cookie), TEST_ENV, now + (SESSION_TTL_SECONDS - 1) * 1000)).toBe(true)
    expect(isAuthenticated(withCookie(cookie), TEST_ENV, now + SESSION_TTL_SECONDS * 1000)).toBe(false)
  })

  it('cambiar la contraseña invalida las sesiones abiertas', () => {
    const cookie = createSessionCookie(req, TEST_ENV)
    expect(isAuthenticated(withCookie(cookie), { ...TEST_ENV, ADMIN_PASSWORD: 'contraseña-nueva' })).toBe(false)
  })

  it('cerrar sesión vacía la cookie', () => {
    expect(clearSessionCookie(req)).toMatch(/^pr_session=; .*Max-Age=0/)
  })
})
