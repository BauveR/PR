import { z } from 'zod'
import { ServerConfigError } from './env'
import { handler, HttpError, json, MAX_BODY_BYTES, readJson } from './http'
import { makeRequest } from './request.testkit'

const schema = z.object({ name: z.string().max(5) })
const echo = handler(async (req) => json(await readJson(req, schema)))

describe('http', () => {
  it('json responde sin caché', () => {
    expect(json({ ok: true }).headers.get('cache-control')).toBe('no-store')
  })

  it('valida el cuerpo con zod y devuelve los campos erróneos', async () => {
    expect(await (await echo(makeRequest('POST', '/', { body: { name: 'Ana' } }))).json()).toEqual({ name: 'Ana' })
    const res = await echo(makeRequest('POST', '/', { body: { name: 'demasiado largo' } }))
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'invalid_input', fields: { name: 'too_big' } })
  })

  it('rechaza tipo de contenido, JSON inválido y cuerpos demasiado grandes', async () => {
    const cases: [Request, number][] = [
      [makeRequest('POST', '/', { body: 'name=a', contentType: 'text/plain' }), 415],
      [makeRequest('POST', '/', { body: '{ roto' }), 400],
      [makeRequest('POST', '/', { body: { name: 'x'.repeat(MAX_BODY_BYTES) } }), 413],
    ]
    for (const [req, status] of cases) expect((await echo(req)).status).toBe(status)
  })

  it('bloquea peticiones que cambian datos desde otro origen', async () => {
    const res = await echo(makeRequest('POST', '/', { body: { name: 'a' }, origin: 'https://malicioso.example' }))
    expect(res.status).toBe(403)
    expect((await echo(makeRequest('POST', '/', { body: { name: 'a' }, origin: 'https://pr.example' }))).status).toBe(200)
  })

  it('traduce HttpError y oculta el resto de errores tras un 500 genérico', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const teapot = handler(async () => {
      throw new HttpError(418, 'teapot')
    })
    expect(await (await teapot(makeRequest('GET', '/'))).json()).toEqual({ error: 'teapot' })
    for (const err of [new ServerConfigError(), new Error('detalle interno con secreto')]) {
      const res = await handler(async () => Promise.reject(err))(makeRequest('GET', '/'))
      expect(res.status).toBe(500)
      expect(await res.text()).not.toMatch(/secreto|configuration/)
    }
  })
})
