import { parseUrlLines } from './links'
import { isPublicHostname } from './publicHost'
import { newsBatchInputSchema } from './schemas'

describe('isPublicHostname', () => {
  it.each(['localhost', 'api.localhost', '127.0.0.1', '169.254.169.254', '10.0.0.5', '[::1]', 'intranet', 'nas.local', 'svc.internal', 'router.lan'])(
    'rechaza %s',
    (host) => expect(isPublicHostname(host)).toBe(false),
  )

  it.each(['www.elpais.example', 'diario.example', 'news.co.uk'])('acepta %s', (host) => expect(isPublicHostname(host)).toBe(true))
})

describe('URLs de noticias', () => {
  it('el lote rechaza destinos internos y el texto pegado los marca como inválidos', () => {
    const base = { clientId: 'client_01' }
    expect(newsBatchInputSchema.safeParse({ ...base, urls: ['http://169.254.169.254/latest'] }).success).toBe(false)
    expect(newsBatchInputSchema.safeParse({ ...base, urls: ['https://diario.example/n'] }).success).toBe(true)
    expect(parseUrlLines('https://diario.example/n\nhttp://localhost:3000/x').invalidLines).toEqual([2])
  })
})
