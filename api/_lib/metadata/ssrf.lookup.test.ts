import type { LookupAddress } from 'node:dns'
import { safeLookup, SsrfError } from './ssrf'

let answer: LookupAddress[] = []
vi.mock('node:dns', () => ({
  lookup: (_h: string, _o: unknown, cb: (e: Error | null, a: LookupAddress[]) => void) =>
    answer.length ? cb(null, answer) : cb(Object.assign(new Error('ENOTFOUND'), { code: 'ENOTFOUND' }), []),
}))

const resolve = (all: boolean) =>
  new Promise<{ error: unknown; result: unknown }>((done) =>
    safeLookup('medio.example', all ? ({ all: true } as never) : {}, (error, address, family) =>
      done({ error, result: all ? address : { address, family } }),
    ),
  )

describe('safeLookup con DNS simulado', () => {
  it('devuelve la primera IP pública (modo simple)', async () => {
    answer = [{ address: '93.184.216.34', family: 4 }]
    expect(await resolve(false)).toEqual({ error: null, result: { address: '93.184.216.34', family: 4 } })
  })

  it('devuelve todas las IPs en modo all (autoSelectFamily de Node)', async () => {
    answer = [{ address: '93.184.216.34', family: 4 }, { address: '2606:2800::1', family: 6 }]
    expect((await resolve(true)).result).toEqual(answer)
  })

  it('rechaza si alguna IP resuelta es privada y propaga los errores de DNS', async () => {
    answer = [{ address: '93.184.216.34', family: 4 }, { address: '192.168.1.10', family: 4 }]
    expect((await resolve(true)).error).toBeInstanceOf(SsrfError)
    answer = []
    expect((await resolve(false)).error).toMatchObject({ code: 'ENOTFOUND' })
  })
})
