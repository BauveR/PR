import { isVercel, readUpstashEnv, ServerConfigError } from './env'

const url = 'https://example-redis.upstash.io'

describe('env del servidor', () => {
  it('sin variables de Upstash devuelve null', () => {
    expect(readUpstashEnv({})).toBeNull()
    expect(readUpstashEnv({ UPSTASH_REDIS_REST_URL: '', UPSTASH_REDIS_REST_TOKEN: '' })).toBeNull()
  })

  it('devuelve las credenciales cuando están las dos', () => {
    expect(readUpstashEnv({ UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: 'tok' })).toEqual({
      url,
      token: 'tok',
    })
  })

  it('falla con un error genérico si falta una o la URL no es https', () => {
    const cases = [
      { UPSTASH_REDIS_REST_URL: url },
      { UPSTASH_REDIS_REST_TOKEN: 'tok' },
      { UPSTASH_REDIS_REST_URL: 'http://insecure.example', UPSTASH_REDIS_REST_TOKEN: 'tok' },
    ]
    for (const env of cases) {
      expect(() => readUpstashEnv(env)).toThrow(ServerConfigError)
      expect(() => readUpstashEnv(env)).toThrow('Invalid server configuration')
    }
  })

  it('detecta si se ejecuta en Vercel', () => {
    expect(isVercel({ VERCEL: '1' })).toBe(true)
    expect(isVercel({})).toBe(false)
  })
})
