import { makeClient } from '../../src/test/factories'
import { stubAuthEnv, TEST_ENV } from './request.testkit'
import { createReportToken, requireReportAccess, verifyReportToken } from './reportToken'
import { createMemoryStorage } from './storage/MemoryStorage'

const secret = TEST_ENV.REPORT_TOKEN_SECRET
const client = makeClient({ id: 'client_a1', reportTokenVersion: 1 })
const now = Date.parse('2026-12-18T12:00:00.000Z')

describe('tokens de reporte', () => {
  it('un token válido da acceso solo a su cliente', () => {
    const { token, expiresAt } = createReportToken(secret, client, 90, now)
    expect(token).toMatch(/^1\.\d{10}\.[A-Za-z0-9_-]{43}$/)
    expect(expiresAt).toBe('2027-03-18T12:00:00.000Z')
    expect(verifyReportToken(secret, client, token, now)).toBe(true)
    expect(verifyReportToken(secret, makeClient({ id: 'client_b1', reportTokenVersion: 1 }), token, now)).toBe(false)
  })

  it('caduca, se revoca al subir la versión y rechaza firmas o formatos alterados', () => {
    const { token } = createReportToken(secret, client, 1, now)
    expect(verifyReportToken(secret, client, token, now + 86_400_001)).toBe(false)
    expect(verifyReportToken(secret, { ...client, reportTokenVersion: 2 }, token, now)).toBe(false)
    expect(verifyReportToken('otro-secreto-de-prueba-0123456789abcdef', client, token, now)).toBe(false)
    const [v, exp] = token.split('.')
    expect(verifyReportToken(secret, client, `${v}.${Number(exp) + 999}.${token.split('.')[2]}`, now)).toBe(false)
    for (const bad of ['', 'abc', `${token}x`, token.replace(/^1/, '01x')]) expect(verifyReportToken(secret, client, bad, now)).toBe(false)
  })

  it('requireReportAccess devuelve el cliente o un 404 que no revela nada', async () => {
    stubAuthEnv()
    const storage = createMemoryStorage()
    await storage.saveClient(client)
    const { token } = createReportToken(secret, client)
    await expect(requireReportAccess(storage, client.id, token)).resolves.toEqual(client)
    for (const [id, t] of [[client.id, null], [client.id, 'malo'], ['noexiste1', token]] as const) {
      await expect(requireReportAccess(storage, id, t)).rejects.toMatchObject({ status: 404 })
    }
  })
})
