import { readMailEnv, ServerConfigError } from '../env'
import { createFakeMailer } from './FakeMailer'
import { createMailer } from './ReportMailer'

const message = { to: 'prensa@acme.example', subject: 'Informe', html: '<p>hola</p>', text: 'hola' }

describe('configuración del correo', () => {
  it('sin Resend devuelve null; vacíos cuentan como ausentes', () => {
    expect(readMailEnv({})).toBeNull()
    expect(readMailEnv({ RESEND_API_KEY: '', MAIL_FROM: '' })).toBeNull()
    expect(readMailEnv({ RESEND_API_KEY: 'clave-de-prueba', MAIL_FROM: 'Agencia <informes@agencia.example>' }))
      .toEqual({ apiKey: 'clave-de-prueba', from: 'Agencia <informes@agencia.example>' })
  })

  it('una clave sin remitente es un error de configuración genérico', () => {
    expect(() => readMailEnv({ RESEND_API_KEY: 'clave-de-prueba' })).toThrow(ServerConfigError)
  })

  it('createMailer simula los envíos si no hay Resend', async () => {
    expect(await createMailer({}).send(message)).toEqual({ status: 'simulated' })
  })

  it('FakeMailer guarda los mensajes sin enviarlos', async () => {
    const mailer = createFakeMailer()
    await mailer.send(message)
    expect(mailer.outbox).toEqual([message])
  })
})
