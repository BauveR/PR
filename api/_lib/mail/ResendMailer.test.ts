import { MailError } from './ReportMailer'
import { createResendMailer, RESEND_ENDPOINT } from './ResendMailer'

const message = { to: 'prensa@acme.example', subject: 'Informe', html: '<p>hola</p>', text: 'hola' }
const config = { apiKey: 'clave-de-prueba', from: 'Agencia <informes@agencia.example>' }

describe('ResendMailer', () => {
  it('envía con la clave en la cabecera y el mensaje en JSON', async () => {
    const fetchFn = vi.fn<typeof fetch>(async () => new Response('{"id":"x"}', { status: 200 }))
    expect(await createResendMailer({ ...config, fetchFn }).send(message)).toEqual({ status: 'sent' })
    const [url, init] = fetchFn.mock.calls[0] ?? []
    expect(url).toBe(RESEND_ENDPOINT)
    expect(new Headers(init?.headers).get('authorization')).toBe('Bearer clave-de-prueba')
    expect(JSON.parse(String(init?.body))).toEqual({ from: config.from, to: [message.to], subject: 'Informe', html: '<p>hola</p>', text: 'hola' })
  })

  it('traduce los fallos a códigos cortos sin la clave ni la respuesta', async () => {
    const rejected = createResendMailer({ ...config, fetchFn: async () => new Response('{"message":"detalle"}', { status: 422 }) })
    await expect(rejected.send(message)).rejects.toEqual(new MailError('provider_422'))
    const offline = createResendMailer({ ...config, fetchFn: () => Promise.reject(new TypeError('fetch failed')) })
    const error = await offline.send(message).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(MailError)
    expect((error as MailError).code).toBe('provider_unreachable')
    expect(JSON.stringify(error)).not.toContain('clave-de-prueba')
  })
})
